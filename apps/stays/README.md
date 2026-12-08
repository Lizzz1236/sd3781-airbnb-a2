# Stay collection

A standalone React 19 / Vite 7 candidate preserving the approved South Korea stay collection. It includes ten stays, relative local media, listing sections, photo dialogs, date and guest controls, a browser-local chat, optional sample profile, and test-only checkout.

## Local build

Use Node.js 22.12 or later within Node 22 and npm. Install and build from this directory:

```sh
npm ci
npm run build
npm run audit:files
npm run preview
```

`npm run build` performs strict TypeScript checks and produces `dist/`. The package lock pins the full dependency tree. No environment variables, backend, login connector, managed storage, analytics, or special runtime are needed.

## Source and output sets

The source set contains `src/`, `public/media/`, `index.html`, `package.json`, `package-lock.json`, `tsconfig.json`, `vite.config.ts`, `vercel.json`, `media-manifest.json`, this README, and `scripts/audit-files.mjs`. It excludes `node_modules/`, validation logs, private reference collections, source screenshots, and build-tool caches.

The static output set is `dist/`: `index.html`, hashed JavaScript and CSS under `assets/`, and the currently referenced photos under `media/`. Hash routes work on static hosting without a backend or rewrite. Assets use relative paths. Official property and photo links remain external links opened by the guest; embedded photos are local.

For a future Vercel deployment, select this app directory as the project root, use `npm ci`, run `npm run build`, and serve `dist`. The checked-in Vercel configuration sets those options. Preparation of this candidate does not authorize publication. Media permissions and branding clearance must be resolved separately before a public deployment.

## Demo data

Checkout uses invented guest details in memory and clears them on completion or reload. The TEST payment method performs no transaction. Chat messages and user-added photos stay in the visitor's browser. No existing browser data is included in the package. The optional demo profile is a fictional preset, not authentication.

`media-manifest.json` records the byte size and SHA-256 of each included local asset. The audit checks exact media integrity, catalog scope, relative media paths, unreferenced assets, and deployment-content exclusions.
