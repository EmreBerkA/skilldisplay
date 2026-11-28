#!/usr/bin/env node
// Fetches GitHub metadata for every item in data/items.json and writes
// data/generated/metadata.json (keyed by item id, sorted, no timestamps, so
// the file only changes when the data does).
//
// Auth: optional. If GITHUB_TOKEN is set (in CI: the built-in, read-only
// Actions token) it is sent; never use a personal token here. Without it the
// public API allows 60 requests per hour, enough for a small list.
//
// Everything fetched is untrusted text: it is type-checked, trimmed and
// length-limited here, and the site renders it as plain text only.

import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const itemsPath = join(root, 'data', 'items.json');
const outPath = join(root, 'data', 'generated', 'metadata.json');

const API = 'https://api.github.com';
const headers = {
  Accept: 'application/vnd.github+json',
  'X-GitHub-Api-Version': '2022-11-28',
  'User-Agent': 'metadata-fetch-script',
};
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

const REPO_RE = /^[\w.-]+\/[\w.-]+$/;
const PATH_RE = /^[\w.\-/]+$/;

async function getJson(url) {
  const res = await fetch(url, { headers, signal: AbortSignal.timeout(15_000) });
  if (!res.ok) {
    const remaining = res.headers.get('x-ratelimit-remaining');
    const hint = remaining === '0' ? ' (rate limit reached; set GITHUB_TOKEN)' : '';
    throw new Error(`${res.status} ${res.statusText} for ${url}${hint}`);
  }
  return res.json();
}

/** Plain, single-line text of at most `max` characters, or null. */
function cleanText(value, max) {
  if (typeof value !== 'string') return null;
  // eslint-disable-next-line no-control-regex
  const text = value.replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim();
  if (!text) return null;
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}

function cleanDate(value) {
  return typeof value === 'string' && !Number.isNaN(Date.parse(value)) ? new Date(value).toISOString() : null;
}

function cleanLicense(license) {
  const id = license?.spdx_id;
  // GitHub reports unrecognised licenses as "NOASSERTION".
  return typeof id === 'string' && /^[\w.+-]{1,64}$/.test(id) && id !== 'NOASSERTION' ? id : null;
}

async function main() {
  const items = JSON.parse(await readFile(itemsPath, 'utf8'));
  const previous = existsSync(outPath) ? JSON.parse(await readFile(outPath, 'utf8')) : {};

  const repoCache = new Map(); // one request per repo, even if several items share it
  const result = {};
  const failures = [];

  for (const item of items) {
    try {
      if (!REPO_RE.test(item.repo)) throw new Error(`invalid repo "${item.repo}"`);
      if (item.path && !PATH_RE.test(item.path)) throw new Error(`invalid path "${item.path}"`);

      if (!repoCache.has(item.repo)) repoCache.set(item.repo, getJson(`${API}/repos/${item.repo}`));
      const repo = await repoCache.get(item.repo);

      let pushedAt = cleanDate(repo.pushed_at);
      if (item.path) {
        // For an item inside a monorepo, use the last commit touching its folder.
        const commits = await getJson(`${API}/repos/${item.repo}/commits?path=${encodeURIComponent(item.path)}&per_page=1`);
        pushedAt = cleanDate(commits?.[0]?.commit?.committer?.date) ?? pushedAt;
      }

      if (!Number.isInteger(repo.stargazers_count) || repo.stargazers_count < 0) throw new Error('missing star count');
      if (!pushedAt) throw new Error('missing push date');

      result[item.id] = {
        stars: repo.stargazers_count,
        description: cleanText(repo.description, 300),
        license: cleanLicense(repo.license),
        pushedAt,
        archived: repo.archived === true,
      };
      console.log(`ok    ${item.id}: ${result[item.id].stars} stars, ${result[item.id].license ?? 'no license'}`);
    } catch (err) {
      failures.push(item.id);
      // Keep the last known good data rather than dropping the item.
      if (previous[item.id]) result[item.id] = previous[item.id];
      console.warn(`fail  ${item.id}: ${err.message}${previous[item.id] ? ' (kept previous data)' : ''}`);
    }
  }

  const sorted = Object.fromEntries(Object.keys(result).sort().map((id) => [id, result[id]]));
  await mkdir(dirname(outPath), { recursive: true });
  await writeFile(outPath, `${JSON.stringify(sorted, null, 2)}\n`);
  console.log(`wrote ${Object.keys(sorted).length} entries to data/generated/metadata.json`);

  if (failures.length === items.length) {
    console.error('every item failed');
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
