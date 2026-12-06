#!/usr/bin/env node
// Build command for Cloudflare Pages: `npm run build:cloudflare`.
//
// - Every build runs the structural checks (scripts/verify.mjs).
// - The launched production build (KOHUM_LAUNCHED=true on the production branch)
//   also runs the release gate, so a deploy fails while any [TO CONFIRM]
//   placeholder or example.com address remains.
import { spawnSync } from 'node:child_process';
import { LAUNCHED, IS_PREVIEW, INDEXABLE, SITE_URL } from '../src/lib/deploy.mjs';

const branch = process.env.CF_PAGES_BRANCH || '(local)';
console.log(`Kohum build: branch=${branch} preview=${IS_PREVIEW} launched=${LAUNCHED} indexable=${INDEXABLE} site=${SITE_URL}`);
if (LAUNCHED && !process.env.SITE_URL) {
  console.error('KOHUM_LAUNCHED=true needs SITE_URL set to the production domain.');
  process.exit(1);
}

const run = (cmd, args) => {
  const r = spawnSync(cmd, args, { stdio: 'inherit', shell: process.platform === 'win32' });
  if (r.status !== 0) process.exit(r.status ?? 1);
};

run('npx', ['astro', 'build']);
run('node', ['scripts/verify.mjs', ...(INDEXABLE ? ['--release'] : [])]);
