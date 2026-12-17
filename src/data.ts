// Loads data/*.json and checks it at build time, so a typo in the hand-edited
// files fails the build instead of silently producing a broken page.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import rawConfig from '../data/config.json';
import rawItems from '../data/items.json';
import type { Config, Item, ItemMetadata, PreviewStatus } from './types';

const PREVIEW_STATUSES: PreviewStatus[] = ['none', 'done', 'needs-api-key', 'failed'];

export const config = rawConfig as Config;

function validate(items: Item[], config: Config): string[] {
  const errors: string[] = [];
  const categories = new Set(config.categories.map((c) => c.id));
  const tags = new Set(config.tags.map((t) => t.id));
  const deps = new Set(config.dependencies.map((d) => d.id));
  const seen = new Set<string>();

  if (!config.sortOptions.some((s) => s.id === config.defaultSort)) {
    errors.push(`config.defaultSort "${config.defaultSort}" is not a sortOptions id`);
  }
  if (!Number.isInteger(config.staleAfterMonths) || config.staleAfterMonths < 1) {
    errors.push('config.staleAfterMonths must be a whole number of months (1 or more)');
  }
  for (const c of config.categories) {
    if (!/^#[0-9a-fA-F]{6}$/.test(c.color)) errors.push(`category "${c.id}": color must be a #rrggbb hex`);
  }
  const itemIds = new Set(items.map((i) => i.id));
  for (const id of config.featured) {
    if (!itemIds.has(id)) errors.push(`config.featured: unknown item "${id}"`);
  }

  for (const item of items) {
    const at = `item "${item.id}"`;
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(item.id)) errors.push(`${at}: id must be kebab-case`);
    if (seen.has(item.id)) errors.push(`${at}: duplicate id`);
    seen.add(item.id);
    if (!item.title) errors.push(`${at}: missing title`);
    if (!/^[\w.-]+\/[\w.-]+$/.test(item.repo)) errors.push(`${at}: repo must be "owner/name"`);
    if (!categories.has(item.category)) errors.push(`${at}: unknown category "${item.category}"`);
    for (const t of item.tags) if (!tags.has(t)) errors.push(`${at}: unknown tag "${t}"`);
    for (const d of item.dependencies) if (!deps.has(d)) errors.push(`${at}: unknown dependency "${d}"`);
    if (typeof item.requiresApiKey !== 'boolean') errors.push(`${at}: requiresApiKey must be true/false`);
    if (!item.installCommand) errors.push(`${at}: missing installCommand`);
    if (item.description !== undefined && item.description.length > 120) {
      errors.push(`${at}: description must be one line (120 characters or fewer)`);
    }
    if (item.about !== undefined && (item.about.length === 0 || item.about.length > 600)) {
      errors.push(`${at}: about must be 1 to 600 characters`);
    }
    if (item.reviewedCommit !== undefined && !/^[0-9a-f]{40}$/.test(item.reviewedCommit)) {
      errors.push(`${at}: reviewedCommit must be a full 40-character commit SHA`);
    }
    if (item.license !== undefined && (item.license.length === 0 || item.license.length > 40)) {
      errors.push(`${at}: license must be 1 to 40 characters`);
    }
    if (item.licenseNote !== undefined) {
      if (item.license === undefined) errors.push(`${at}: licenseNote needs license`);
      if (item.licenseNote.length === 0 || item.licenseNote.length > 160) {
        errors.push(`${at}: licenseNote must be 1 to 160 characters`);
      }
    }
    if (!PREVIEW_STATUSES.includes(item.previewStatus)) {
      errors.push(`${at}: previewStatus must be one of ${PREVIEW_STATUSES.join(', ')}`);
    }
  }
  return errors;
}

export const items = rawItems as Item[];

const errors = validate(items, config);
if (errors.length > 0) {
  throw new Error(`Invalid data in data/*.json:\n- ${errors.join('\n- ')}`);
}

/**
 * GitHub metadata written by scripts/fetch-metadata.mjs, keyed by item id.
 * Optional: the site builds without it (values show as unknown). The file
 * holds fetched, untrusted data, so entries with the wrong shape are dropped.
 */
function loadMetadata(): Map<string, ItemMetadata> {
  const file = join(process.cwd(), 'data', 'generated', 'metadata.json');
  const result = new Map<string, ItemMetadata>();
  if (!existsSync(file)) return result;

  const raw: unknown = JSON.parse(readFileSync(file, 'utf8'));
  if (typeof raw !== 'object' || raw === null) return result;

  for (const [id, m] of Object.entries(raw as Record<string, Partial<ItemMetadata>>)) {
    const ok =
      Number.isInteger(m?.stars) &&
      (m.description === null || typeof m.description === 'string') &&
      (m.license === null || typeof m.license === 'string') &&
      typeof m.pushedAt === 'string' &&
      !Number.isNaN(Date.parse(m.pushedAt)) &&
      typeof m.archived === 'boolean';
    if (ok) result.set(id, m as ItemMetadata);
    else console.warn(`[data] ignoring malformed metadata for "${id}"`);
  }
  return result;
}

export const metadata = loadMetadata();

/**
 * Preview files that exist in public/previews/ for an item, as paths relative
 * to the site root. Missing files are left out so the UI can fall back.
 * Only items with previewStatus "done" show a preview, so a preview that is
 * not approved yet can stay in the repo without appearing on the site.
 * `video` is the result only (cards); `explainer` is the longer
 * request -> process -> result film (detail page).
 * Runs at build time (process.cwd() is the project root).
 */
export function previewFiles(item: Pick<Item, 'id' | 'previewStatus'>): {
  poster?: string;
  video?: string;
  explainer?: string;
} {
  if (item.previewStatus !== 'done') return {};
  const id = item.id;
  const dir = join(process.cwd(), 'public', 'previews');
  const file = (name: string) => (existsSync(join(dir, name)) ? `previews/${name}` : undefined);
  return {
    poster: file(`${id}.jpg`),
    video: file(`${id}.webm`),
    explainer: file(`${id}-explainer.webm`),
  };
}
