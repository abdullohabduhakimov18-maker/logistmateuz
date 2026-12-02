import { Game } from './game';
import { logoReady } from './core/brand';

function boot(): void {
  const canvas = document.getElementById('game');
  if (!(canvas instanceof HTMLCanvasElement)) throw new Error('Missing <canvas id="game">');
  const game = new Game(canvas, document.body);
  game.start();
  // Exposed only with #debug in the URL, for automated test drives.
  if (location.hash === '#debug') (window as unknown as { longHaul: Game }).longHaul = game;
}

// The logo is drawn onto truck and trailer textures, so it must be decoded first.
logoReady.then(boot);
