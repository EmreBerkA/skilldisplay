// Maps skill items (data/items.json + fetched metadata) onto the generic view
// models the components use. This is the only place that knows the gallery
// shows skills; components stay generic.
import type { DetailData, Fact, GalleryItem } from '../components/card-data';
import { config, metadata, previewFiles } from '../data';
import type { Item } from '../types';

export const base = import.meta.env.BASE_URL.replace(/\/$/, '');

const categories = new Map(config.categories.map((c) => [c.id, c]));
const tagLabels = new Map(config.tags.map((t) => [t.id, t.label.toLowerCase()]));
const depLabels = new Map(config.dependencies.map((d) => [d.id, d.label]));
const commercial = new Set(config.commercialLicenses);

/** 1234 -> "1.2k", 201894 -> "202k" */
export const compact = (n: number) =>
  n < 1000 ? String(n) : n < 10_000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, '')}k` : `${Math.round(n / 1000)}k`;

export const detailPath = (id: string) => `${base}/skills/${id}/`;

const sourceUrl = (item: Item) => `https://github.com/${item.repo}${item.path ? `/tree/HEAD/${item.path}` : ''}`;

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

/** True when the date is older than config.staleAfterMonths, measured at build time (builds run daily). */
function isStale(iso: string) {
  const limit = new Date();
  limit.setUTCMonth(limit.getUTCMonth() - config.staleAfterMonths);
  return new Date(iso) < limit;
}

/** The reviewed license from items.json wins over GitHub's repo-level one. */
function licenseText(item: Item, repoLicense: string | null | undefined, haveMeta: boolean) {
  if (item.license) return item.licenseNote ? `${item.license} · ${item.licenseNote}` : item.license;
  if (!haveMeta) return 'Unknown';
  return repoLicense ?? 'None found at repository level; check the repository before reusing';
}

export function toGalleryItem(item: Item): GalleryItem {
  // GitHub metadata may be missing (fetch not run, or failed): treat as unknown.
  const meta = metadata.get(item.id);
  const stars = meta?.stars ?? null;
  const license = item.license ?? meta?.license ?? null;
  const pushedAt = meta?.pushedAt ?? null;

  const category = categories.get(item.category)!;
  const files = previewFiles(item.id);
  const deps = item.dependencies.map((d) => depLabels.get(d) ?? d);
  const requirements = [
    ...(item.requiresApiKey ? [] : ['no-api-key']),
    ...(license && commercial.has(license) ? ['commercial'] : []),
  ];

  return {
    facets: {
      category: [item.category],
      tag: item.tags,
      dep: item.dependencies,
      req: requirements,
    },
    sortValues: { title: item.title, stars, pushedAt },
    thresholdValue: stars,
    id: item.id,
    title: item.title,
    href: detailPath(item.id),
    description: item.description ?? meta?.description ?? undefined,
    poster: files.poster && `${base}/${files.poster}`,
    video: files.video && `${base}/${files.video}`,
    label: { text: category.label, color: category.color },
    tags: item.tags.map((t) => tagLabels.get(t) ?? t),
    stat: { value: stars === null ? '—' : compact(stars), label: 'GitHub stars' },
    meta: [deps.length ? deps.join(' · ') : 'No dependencies', item.requiresApiKey ? 'API key' : 'No API key'].join(' · '),
    command: item.installCommand,
    external: { href: sourceUrl(item), label: 'GitHub' },
  };
}

export function toDetail(item: Item): DetailData {
  const card = toGalleryItem(item);
  const meta = metadata.get(item.id);
  const deps = item.dependencies.map((d) => depLabels.get(d) ?? d);

  const notices: string[] = [];
  if (meta?.archived) notices.push('The owner has archived this repository. It is read-only and no longer maintained.');
  else if (meta && isStale(meta.pushedAt)) {
    const months = config.staleAfterMonths === 1 ? 'a month' : `${config.staleAfterMonths} months`;
    notices.push(`Not updated in over ${months}. It may not work with current versions of Claude.`);
  }

  const facts: Fact[] = [
    { label: 'Repository', value: item.path ? `${item.repo}/${item.path}` : item.repo, href: sourceUrl(item) },
    { label: 'Category', value: card.label.text, href: `${base}/?category=${item.category}` },
    { label: 'Runs with', value: deps.length ? deps.join(', ') : 'No extra tools' },
    { label: 'API key', value: item.requiresApiKey ? 'Required' : 'Not required' },
    { label: 'License', value: licenseText(item, meta?.license, meta !== undefined) },
    { label: 'GitHub stars', value: meta ? meta.stars.toLocaleString('en-US') : 'Unknown' },
    { label: 'Last updated', value: meta ? formatDate(meta.pushedAt) : 'Unknown' },
  ];

  const explainer = previewFiles(item.id).explainer;

  return {
    ...card,
    about: item.about,
    explainer: explainer && `${base}/${explainer}`,
    tagLinks: item.tags.map((t) => ({ label: tagLabels.get(t) ?? t, href: `${base}/?tag=${t}` })),
    facts,
    notices,
    commandNote:
      'Skills run with your agent’s permissions. Read the SKILL.md and any bundled scripts in the repository before installing.',
  };
}
