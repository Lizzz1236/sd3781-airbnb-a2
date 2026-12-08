#!/usr/bin/env node
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const read = (path) => readFileSync(join(root, path), 'utf8');
const config = JSON.parse(read('vercel.json'));
const pkg = JSON.parse(read('package.json'));
assert.equal(config.framework, null);
assert.equal(config.outputDirectory, 'storybook-static');
assert.equal(config.buildCommand, 'pnpm build-storybook:r8');
assert.match(config.installCommand, /npm ci --prefix \.\.\/stays.*pnpm install --frozen-lockfile/);
for (const name of ['build', 'build-storybook', 'build-storybook:r8']) {
  assert.match(pkg.scripts[name], /-c \.storybook-r8 -o storybook-static/);
  assert.match(pkg.scripts[name], /--disable-telemetry/);
}
const index = JSON.parse(read('storybook-static/index.json'));
const entries = Object.values(index.entries);
for (const title of ['R8/Button', 'R8/Listing Card']) {
  assert(entries.some((entry) => entry.title === title && entry.type === 'story'), `Missing ${title}`);
}
for (const id of ['r8-button--try-buttons', 'r8-listing-card--stay-2572', 'r8-listing-card--korea-collection']) {
  assert(index.entries[id], `Missing ${id}`);
}
const guestSections = ['Home', 'Listing Detail', 'Booking', 'Shared'];
for (const section of guestSections) {
  assert(entries.some(e => e.type === 'story' && e.title.startsWith(`Guest site/${section}/`)), `Missing ${section}`);
}
assert(entries.every(e => ['R8/Button', 'R8/Listing Card'].includes(e.title) || guestSections.some(s => e.title.startsWith(`Guest site/${s}/`))));
for (const path of ['storybook-static/index.html', 'storybook-static/iframe.html', 'src/components/Button/fonts/OFL.txt', 'src/components/Button/fonts/inter-latin-600-normal.woff2', '.storybook-r8/inter-latin-400-normal.woff2']) {
  assert(existsSync(join(root, path)), `Missing ${path}`);
}
assert(!existsSync(join(root, 'storybook-static/project.json')), 'Generated telemetry metadata must be omitted');
assert(!read('storybook-static/iframe.html').includes('/home/ubuntu/'), 'Local machine path in runtime output');
const detail = read('../stays/dist/index.html');
assert.equal(read('storybook-static/guest-app/index.html'), detail);
assert(!detail.includes('/home/ubuntu/'));
const media = JSON.parse(read('../stays/media-manifest.json'));
for (const asset of media) {
  assert(existsSync(join(root, 'storybook-static', asset.file)), `Missing story asset ${asset.file}`);
  assert(existsSync(join(root, 'storybook-static/guest-app', asset.file)), `Missing linked guest asset ${asset.file}`);
}
const forbidden = [];
function inspect(directory = '', generated = false) {
  for (const entry of readdirSync(join(root, directory), { withFileTypes: true })) {
    if (entry.name === 'node_modules') continue; // Temporary scoped test dependencies, never shipped.
    const path = join(directory, entry.name);
    if (entry.name.startsWith('.env') || ['.mcp.json', '.git', '.vercel', '.claude', '.qwen', '.vscode'].includes(entry.name)) forbidden.push(path);
    if (entry.isDirectory()) inspect(path, generated || entry.name === 'storybook-static');
  }
}
inspect();
assert.deepEqual(forbidden, [], 'Forbidden runtime metadata found');
console.log(JSON.stringify({ status: 'passed', stories: entries.filter((entry) => entry.type === 'story').map(({ id, title }) => ({ id, title })), output: config.outputDirectory, detailMatchesSource: true, mediaCount: media.length, forbiddenMetadata: forbidden }, null, 2));
