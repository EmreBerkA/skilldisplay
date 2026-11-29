// View model shared by the gallery components. Generic on purpose: the
// components never know they are showing skills (see CLAUDE.md).
export interface CardData {
  id: string;
  title: string;
  /** Where the card links to (opens in a new tab). */
  href: string;
  description?: string;
  /** URL of a still image. */
  poster?: string;
  /** URL of a short looping preview video. */
  video?: string;
  label: { text: string; color: string };
  tags: string[];
  /** One numeric field shown next to the title, already formatted. */
  stat?: { value: string; label: string };
  /** Short secondary line in the card footer. */
  meta?: string;
  /** Command shown with a copy button in the featured card. */
  command?: string;
  /** Link to the item's source, shown as a secondary button. */
  external?: { href: string; label: string };
}

/** One row in the detail view's facts list. */
export interface Fact {
  label: string;
  value: string;
  /** Makes the value a link; external links open in a new tab. */
  href?: string;
}

/** Everything the generic detail view shows for one item. */
export interface DetailData extends CardData {
  /** Longer plain-language explanation, shown under "What it does". */
  about?: string;
  /** URL of a longer explainer video; the detail view prefers it over `video`. */
  explainer?: string;
  /** Tags that link back to the gallery filtered by that tag. */
  tagLinks: { label: string; href: string }[];
  facts: Fact[];
  /** Short warnings shown above the facts (e.g. "not updated recently"). */
  notices: string[];
  /** Text shown next to the command, e.g. a safety note. */
  commandNote?: string;
}

/** A card plus what the gallery needs to filter, search and sort it. */
export interface GalleryItem extends CardData {
  /** Facet id -> option ids this item has, e.g. { category: ['video'], tag: ['editing'] }. */
  facets: Record<string, string[]>;
  /** Sort field -> value; null sorts last. */
  sortValues: Record<string, string | number | null>;
  /** Numeric value checked by the minimum threshold filter; null = unknown. */
  thresholdValue: number | null;
}

export interface FacetOption {
  id: string;
  label: string;
  count: number;
  color?: string;
}

/** One filter group in the sidebar. */
export interface Facet {
  id: string;
  label: string;
  /** "any": item matches if it has one of the checked options; "all": it must have every checked option. */
  mode: 'any' | 'all';
  options: FacetOption[];
}

export interface SortChoice {
  id: string;
  label: string;
  field: string;
  direction: 'asc' | 'desc';
}

export interface Threshold {
  label: string;
  /** Choices, e.g. [0, 100, 1000]; 0 means no minimum. */
  values: number[];
}
