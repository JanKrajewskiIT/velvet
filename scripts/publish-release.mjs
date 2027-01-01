#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import path from 'node:path';

const publishOrder = [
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
const archives = new Map();

for (const file of readdirSync(directory).filter((name) => name.endsWith('.tgz'))) {
  const archive = path.join(directory, file);
  const manifest = JSON.parse(readArchiveManifest(archive));
  archives.set(manifest.name, { archive, version: manifest.version });
}

const channel = version.includes('-') ? version.slice(version.indexOf('-') + 1).split(/[.+]/u)[0] : undefined;

for (const name of publishOrder) {
  const packed = archives.get(name);
  if (!packed) throw new Error(`Missing archive for ${name}.`);
  const args = ['publish', packed.archive, '--access', 'public', '--ignore-scripts', '--no-git-checks'];
  if (channel) args.push('--tag', channel);
  const useShell = process.platform === 'win32';
  const spawnArgs = useShell ? args.map((value) => (/\s/u.test(value) ? `"${value}"` : value)) : args;
  const result = spawnSync(useShell ? 'pnpm.cmd' : 'pnpm', spawnArgs, {
    stdio: 'inherit',
    shell: useShell,
    env: process.env,
  });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error(`pnpm publish failed for ${name}.`);
  }
}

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
