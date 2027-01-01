#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const publishable = [
  'packages/configs',
  'packages/reactive',
  'packages/i18n',
  'packages/auth',
  'packages/ui',
  'packages/data',
];

const destination = path.resolve(process.argv[2] ?? '.artifacts');
mkdirSync(destination, { recursive: true });
for (const file of readdirSync(destination)) {
  if (file.endsWith('.tgz')) rmSync(path.join(destination, file));
}

const catalog = readCatalog(readFileSync('pnpm-workspace.yaml', 'utf8'));
const workspaceVersions = readWorkspaceVersions();

for (const directory of publishable) {
  run('pnpm', ['--dir', directory, 'pack', '--pack-destination', destination]);
}

const archives = readdirSync(destination).filter((file) => file.endsWith('.tgz'));
if (archives.length !== publishable.length) {
  throw new Error(`Expected ${publishable.length} archives, found ${archives.length}.`);
}

for (const archive of archives) {
  rewriteArchive(path.join(destination, archive), catalog, workspaceVersions);
}

console.log(`Packed ${archives.length} GitHub Packages archives in ${destination}.`);

function readCatalog(source) {
  const catalog = new Map();
  let inCatalog = false;
  for (const raw of source.split(/\r?\n/u)) {
    if (raw === 'catalog:') {
      inCatalog = true;
      continue;
    }
    if (inCatalog && raw !== '' && !raw.startsWith(' ') && !raw.startsWith('\t')) {
      break;
    }
    if (!inCatalog) continue;
    const match = /^\s+(?:'([^']+)'|"([^"]+)"|([^:]+)):\s+(.+)$/u.exec(raw);
    if (!match) continue;
    catalog.set(match[1] ?? match[2] ?? match[3].trim(), match[4].trim());
  }
  if (catalog.size === 0) {
    throw new Error('pnpm-workspace.yaml does not declare a default catalog.');
  }
  return catalog;
}

function readWorkspaceVersions() {
  const versions = new Map();
  for (const entry of readdirSync('packages', { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const manifest = JSON.parse(readFileSync(path.join('packages', entry.name, 'package.json'), 'utf8'));
    versions.set(manifest.name, manifest.version);
  }
  return versions;
}

function rewriteArchive(archive, catalog, workspaceVersions) {
  const extractDir = mkdtempSync(path.join(tmpdir(), 'velvet-pack-'));
  try {
    run('tar', ['-xzf', archive, '-C', extractDir]);
    const manifestPath = path.join(extractDir, 'package', 'package.json');
    const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
    rewriteManifest(manifest, catalog, workspaceVersions);
    const leftover = JSON.stringify(manifest);
    if (leftover.includes('catalog:') || leftover.includes('workspace:')) {
      throw new Error(`${path.basename(archive)} still contains catalog: or workspace: after rewrite.`);
    }
    writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
    rmSync(archive);
    run('tar', ['-czf', archive, '-C', extractDir, 'package']);
  } finally {
    rmSync(extractDir, { recursive: true, force: true });
  }
}

function rewriteManifest(manifest, catalog, workspaceVersions) {
  for (const field of ['dependencies', 'devDependencies', 'optionalDependencies', 'peerDependencies', 'overrides']) {
    if (manifest[field] && typeof manifest[field] === 'object') {
      manifest[field] = rewriteMap(manifest[field], catalog, workspaceVersions);
    }
  }
  if (manifest.pnpm?.overrides) {
    manifest.pnpm.overrides = rewriteMap(manifest.pnpm.overrides, catalog, workspaceVersions);
  }
}

function rewriteMap(entries, catalog, workspaceVersions) {
  return Object.fromEntries(
    Object.entries(entries).map(([name, value]) => [name, rewriteSpecifier(name, value, catalog, workspaceVersions)]),
  );
}

function rewriteSpecifier(name, value, catalog, workspaceVersions) {
  if (typeof value !== 'string') return value;
  if (value === 'catalog:' || value.startsWith('catalog:')) {
    const resolved = catalog.get(name);
    if (!resolved) throw new Error(`No catalog entry for ${name}.`);
    return resolved;
  }
  if (value.startsWith('workspace:')) {
    const version = workspaceVersions.get(name);
    if (!version) throw new Error(`No workspace version for ${name}.`);
    return version;
  }
  return value;
}

function run(command, args) {
  const useShell = process.platform === 'win32';
  const executable = command === 'pnpm' && useShell ? 'pnpm.cmd' : command;
  const spawnArgs = useShell ? args.map(quoteWindowsArg) : args;
  const result = spawnSync(executable, spawnArgs, {
    stdio: 'inherit',
    shell: useShell,
  });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error(`${executable} ${args.join(' ')} failed with exit ${result.status}.`);
  }
}

function quoteWindowsArg(value) {
  return /\s/u.test(value) ? `"${value}"` : value;
}
