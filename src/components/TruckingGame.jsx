import gameHtml from '../pages/trucking-game-html.js';

/**
 * Long Haul, the 3D trucking game (games/long-haul, three.js). It owns the whole
 * viewport, keyboard and touch input, so it runs in an iframe under the navbar.
 * Rebuild the bundled page with `npm run build:game` after editing the game source.
 */
export default function TruckingGame() {
  return (
    <div className="lm-academy lm-game-frame-wrap">
      <iframe
        className="lm-academy-frame"
        title="Long Haul trucking game"
        srcDoc={gameHtml}
        allow="fullscreen; autoplay; accelerometer; gyroscope"
        allowFullScreen
        // Give the game keyboard focus as soon as it loads.
        onLoad={(e) => e.currentTarget.focus()}
      />
    </div>
  );
}
