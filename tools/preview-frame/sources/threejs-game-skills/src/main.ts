// @ts-nocheck: the site's `astro check` covers the whole repo, where three is not installed. Type-check in the game project (see README).
import '@fontsource/big-shoulders-display/700';
import '@fontsource/big-shoulders-display/800';
import '@fontsource/archivo/500.css';
import '@fontsource/archivo/700.css';
import './styles.css';
import { Game } from './game/Game';

const canvas = document.querySelector<HTMLCanvasElement>('#game-canvas');
if (!canvas) throw new Error('Missing #game-canvas element.');

const params = new URLSearchParams(location.search);
const film = params.has('film');

async function boot(): Promise<void> {
  // the HUD and the canvas decals use the display fonts: wait for them before drawing
  await Promise.all([
    document.fonts.load('800 100px "Big Shoulders Display"'),
    document.fonts.load('700 100px "Big Shoulders Display"'),
    document.fonts.load('700 20px "Archivo"'),
    document.fonts.load('500 20px "Archivo"'),
  ]);
  const game = new Game(canvas!, { film, bot: params.has('bot'), samples: film ? 4 : 4 });
  if (film) {
    window.__SKERROW_READY__ = true;
  } else {
    game.start();
  }
  if (import.meta.hot) import.meta.hot.dispose(() => game.dispose());
}

void boot();
