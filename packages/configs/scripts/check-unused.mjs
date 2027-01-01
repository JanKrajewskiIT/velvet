#!/usr/bin/env node
import { existsSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import { prepareQualityOutput, qualityOutput, runQualityTool } from './quality-process.mjs';

const findWorkspaceCatalog = (start) => {
  let directory = start;
  while (true) {
    if (existsSync(path.join(directory, 'pnpm-workspace.yaml'))) return directory;
    const parent = path.dirname(directory);
    if (parent === directory) return undefined;
    directory = parent;
  }
};

prepareQualityOutput('unused-code.json');
const workspaceRoot = findWorkspaceCatalog(process.cwd());
const knipArgs = ['--reporter', 'json'];
if (workspaceRoot && workspaceRoot !== process.cwd()) knipArgs.push('--exclude', 'catalogReferences');
const result = runQualityTool('knip', 'knip', knipArgs);
const report = JSON.parse(result.stdout);
if (!Array.isArray(report.issues)) throw new Error('Knip did not return a complete report.');
writeFileSync(path.join(qualityOutput, 'unused-code.json'), `${JSON.stringify(report, null, 2)}\n`);
if (result.status !== 0 || report.issues.length)
  throw new Error('Unused-code check failed; inspect reports/quality/unused-code.json.');
console.info('Unused-code check passed. Public library entry exports remain supported.');
