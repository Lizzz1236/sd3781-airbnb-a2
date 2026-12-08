#!/usr/bin/env node
import { readFileSync, writeFileSync, rmSync, cpSync } from 'node:fs';
import { resolve } from 'node:path';

const output = resolve('storybook-static');
// Storybook emits build telemetry timestamps and machine-specific builder paths.
// These are unnecessary for serving the static manager and stories.
rmSync(resolve(output, 'project.json'), { force: true });
// Storybook skips index.html while copying staticDirs. Preserve the complete guest app.
cpSync(resolve('../stays/dist'), resolve(output, 'guest-app'), { recursive: true });
const framePath = resolve(output, 'iframe.html');
let frame = readFileSync(framePath, 'utf8');
frame = frame.replace(/window\.FRAMEWORK_OPTIONS\s*=\s*[^;]*;/, 'window.FRAMEWORK_OPTIONS = {};');
if (frame.includes('/home/ubuntu/') || frame.includes('viteConfigPath')) {
  throw new Error('Machine-specific build configuration remains in iframe.html');
}
writeFileSync(framePath, frame);
console.log('Removed generated project telemetry and runtime machine-specific builder options.');
