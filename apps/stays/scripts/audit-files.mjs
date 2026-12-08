import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const root = process.cwd();
const errors = [];
const manifest = JSON.parse(fs.readFileSync("media-manifest.json", "utf8"));
const expected = new Set(manifest.map(item => item.file));
const fail = message => errors.push(message);
const sha256 = file => crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");

for (const base of ["public", "dist"]) {
  if (!fs.existsSync(base)) { fail(`${base} is missing`); continue; }
  const dir = path.join(base, "media");
  for (const file of fs.readdirSync(dir)) {
    if (!expected.has(`media/${file}`)) fail(`Unreferenced media in ${base}: ${file}`);
  }
  for (const item of manifest) {
    const file = path.join(base, item.file);
    if (!fs.existsSync(file)) fail(`Missing ${file}`);
    else if (sha256(file) !== item.sha256 || fs.statSync(file).size !== item.bytes) fail(`Media mismatch: ${file}`);
  }
}

const catalog = JSON.parse(fs.readFileSync("src/lib/r6CatalogData.json", "utf8"));
const used = new Set(["media/brand-logo.png"]);
for (const stay of catalog) {
  const refs = [stay.photo, ...(stay.gallery || []).map(p => p.src), ...(stay.spaceRefs || []).map(p => p.src)];
  for (const ref of refs) {
    if (!ref?.startsWith("./media/")) fail(`Non-relative embedded media: ${stay.id}: ${ref}`);
    else used.add(ref.slice(2));
  }
}
for (const file of expected) if (!used.has(file)) fail(`Unused packaged media: ${file}`);
if (catalog.length !== 10 || catalog.some(stay => stay.country !== "South Korea")) fail("Unexpected catalog scope");

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (["node_modules", "validation", ".git"].includes(entry.name)) continue;
    const file = path.join(dir, entry.name);
    if (entry.isSymbolicLink()) { fail(`Symlink: ${file}`); continue; }
    if (entry.isDirectory()) { walk(file); continue; }
    if (entry.name.startsWith(".env")) fail(`Environment file: ${file}`);
    if (!/\.(?:tsx?|jsx?|mjs|json|html|css|md|txt)$/.test(file)) continue;
    // The audit itself declares banned patterns, but does not execute them.
    if (path.relative(root, file).replaceAll(path.sep, "/") === "scripts/audit-files.mjs") continue;
    const text = fs.readFileSync(file, "utf8");
    for (const pattern of [/\/home\/(?:ubuntu|[^/\s]+)/i, /\/manus-storage\//i, /__HANOK_REFS__|__WOUTER_ROUTES__/, /vite-plugin-manus-runtime|__manus__|forge\.butterfly-effect/i, /BUILT_IN_FORGE_API|VITE_FRONTEND_FORGE|VITE_OAUTH|VITE_ANALYTICS/, /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/]) {
      if (pattern.test(text)) fail(`Forbidden deployment content: ${path.relative(root, file)} (${pattern})`);
    }
  }
}
walk(root);
if (errors.length) { console.error(errors.join("\n")); process.exit(1); }
console.log(`PASS: ${catalog.length} stays; ${manifest.length} referenced local media; matching media hashes in public and dist; no private paths, hidden guide, runtime, environment files, or symlinks.`);
