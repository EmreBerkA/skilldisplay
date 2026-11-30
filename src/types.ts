// Shapes of the hand-edited files in data/. Validation lives in src/data.ts.

export type PreviewStatus = 'none' | 'done' | 'needs-api-key' | 'failed';

/** One entry in data/items.json. */
export interface Item {
  /** Unique, kebab-case. Also the preview file name: public/previews/<id>.webm / .jpg */
  id: string;
  title: string;
  /** GitHub "owner/name". */
  repo: string;
  /** Sub-directory inside the repo when it holds several items (e.g. "skills/frontend-design"). */
  path?: string;
  /** One plain-language line on what it does, shown on the card. Overrides the GitHub repo description. */
  description?: string;
  /** "What it does" on the detail page: 2-3 plain-language sentences, in our own words. */
  about?: string;
  /** A category id from config.categories. */
  category: string;
  /** Tag ids from config.tags. */
  tags: string[];
  requiresApiKey: boolean;
  /** Dependency ids from config.dependencies. */
  dependencies: string[];
  installCommand: string;
  previewStatus: PreviewStatus;
  /**
   * License found in the security review (SPDX id, or a name such as "Remotion License").
   * Overrides the repo-level license from GitHub, which misses licenses kept in a skill's folder.
   */
  license?: string;
  /** Short note shown after the license, e.g. where it was found or its terms. Needs `license`. */
  licenseNote?: string;
  /** Full commit SHA of the repo that was security-reviewed (docs/preview-protocol.md). */
  reviewedCommit?: string;
}

/** Fields written by scripts/fetch-metadata.mjs into data/generated/metadata.json, keyed by item id. */
export interface ItemMetadata {
  stars: number;
  description: string | null;
  /** SPDX id (e.g. "MIT"), or null when the repo has no license. */
  license: string | null;
  /** ISO date of the last push (for items with a `path`: last commit touching that folder). */
  pushedAt: string;
  archived: boolean;
}

export interface Option {
  id: string;
  label: string;
}

export interface Category extends Option {
  /** Hex color used for the category's label and clip strip. */
  color: string;
}

export interface SortOption extends Option {
  field: 'stars' | 'pushedAt' | 'title';
  direction: 'asc' | 'desc';
}

/** data/config.json */
export interface Config {
  categories: Category[];
  /** Item ids shown in the featured card at the top, in order. */
  featured: string[];
  tags: Option[];
  dependencies: Option[];
  sortOptions: SortOption[];
  defaultSort: string;
  /** Choices for the "minimum stars" filter. */
  starThresholds: number[];
  /** An item whose last change is older than this shows a "not updated recently" notice. */
  staleAfterMonths: number;
  /** SPDX ids that allow commercial use, for the "commercial use" filter. */
  commercialLicenses: string[];
}
