// @ts-nocheck: the site's `astro check` covers the whole repo, where three is not installed. Type-check in the game project (see README).
interface SkerrowFilmHooks {
  renderFrame(frame: number): void;
  hide(name: string, hidden: boolean): void;
  state(): { t: number; speedKn: number; heel: number; lifted: boolean; gate: number; delta: number; calls: number; triangles: number; runnersY: number[]; windward: number };
}

interface Window {
  __SKERROW_FILM__?: SkerrowFilmHooks;
  __SKERROW_READY__?: boolean;
}
