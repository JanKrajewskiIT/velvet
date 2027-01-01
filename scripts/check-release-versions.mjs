#!/usr/bin/env node
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

const workspacePackages = [
  '@jankrajewskiit/ui',
  '@jankrajewskiit/data',
  '@jankrajewskiit/auth',
  '@jankrajewskiit/i18n',
  '@jankrajewskiit/reactive',
  '@jankrajewskiit/configs',
  '@jankrajewskiit/demo',
];

const tag = process.env.RELEASE_TAG ?? process.argv[2];
if (!tag) {
  throw new Error('Pass the release tag as RELEASE_TAG or the first argument.');
}

const semver = /^v(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)(-[0-9A-Za-z.-]+)?(\+[0-9A-Za-z.-]+)?$/u;
if (!semver.test(tag)) {
  throw new Error('Release tag must be v<semver>.');
}

const expected = tag.slice(1);
const packagesDir = path.resolve('packages');
const manifests = readdirSync(packagesDir, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => {
    const file = path.join(packagesDir, entry.name, 'package.json');
    return JSON.parse(readFileSync(file, 'utf8'));
  });

const byName = new Map(manifests.map((manifest) => [manifest.name, manifest]));
const missing = workspacePackages.filter((name) => !byName.has(name));
if (missing.length > 0) {
  throw new Error(`Workspace is missing packages: ${missing.join(', ')}.`);
}

const mismatched = workspacePackages.filter((name) => byName.get(name).version !== expected);
if (mismatched.length > 0) {
  const details = mismatched.map((name) => `${name}@${byName.get(name).version}`).join(', ');
  throw new Error(`Release tag ${tag} does not match package versions: ${details}.`);
}

console.log(`All seven workspace packages match ${tag}.`);
