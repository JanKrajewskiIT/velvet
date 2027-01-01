#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import path from 'node:path';

const publishable = [
  '@jankrajewskiit/configs',
  '@jankrajewskiit/reactive',
  '@jankrajewskiit/i18n',
  '@jankrajewskiit/auth',
  '@jankrajewskiit/ui',
  '@jankrajewskiit/data',
];

const directory = path.resolve(process.argv[2] ?? '.artifacts');
const tag = process.env.RELEASE_TAG;
if (!tag) throw new Error('RELEASE_TAG is required.');
const version = tag.slice(1);

const archives = readdirSync(directory).filter((file) => file.endsWith('.tgz'));
if (archives.length !== publishable.length) {
  throw new Error(`Expected ${publishable.length} archives, found ${archives.length}.`);
}

const found = new Set();
for (const archive of archives) {
  const manifest = JSON.parse(readArchiveManifest(path.join(directory, archive)));
  if (!publishable.includes(manifest.name)) {
    throw new Error(`Unexpected packed package ${manifest.name}.`);
  }
  if (manifest.version !== version) {
    throw new Error(`${manifest.name} archive version ${manifest.version} differs from ${version}.`);
  }
  if (manifest.private === true) {
    throw new Error(`${manifest.name} is private and must not be published.`);
  }
  const text = JSON.stringify(manifest);
  if (text.includes('catalog:') || text.includes('workspace:')) {
    throw new Error(`${manifest.name} archive still contains catalog: or workspace:.`);
  }
  found.add(manifest.name);
}

const missing = publishable.filter((name) => !found.has(name));
if (missing.length > 0) {
  throw new Error(`Missing packed packages: ${missing.join(', ')}.`);
}

console.log(`Packed archives match ${tag}.`);

function readArchiveManifest(archive) {
  const result = spawnSync('tar', ['-xOf', archive, 'package/package.json'], {
    encoding: 'utf8',
  });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error(`Unable to read package.json from ${archive}.`);
  }
  return result.stdout;
}
