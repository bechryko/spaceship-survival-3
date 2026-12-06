import './Development.css';

import { useEffect, useRef } from 'react';
import { NavLink } from 'react-router';
import {
  activeAsteroidBlueprint,
  iceAsteroidBlueprint,
  ironAsteroidBlueprint,
  magneticAsteroidBlueprint,
  opalAsteroidBlueprint,
  platinumAsteroidBlueprint,
  regularAsteroidBlueprint,
  stargrazingAsteroidBlueprint
} from 'spaceship-survival-3/Game/asteroids';
import { forceRedirect, Page } from 'spaceship-survival-3/hooks';
import { isDevMode } from 'spaceship-survival-3/is-dev-mode';
import AsteroidSVGGenerator from './AsteroidSVGGenerator';

export default function Development() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const canvasHeight = 200;
  const canvasWidth = 300;

  useEffect(() => {
    const ctx = canvasRef.current!.getContext('2d')!;
    ctx.clearRect(0, 0, canvasWidth, canvasHeight);

    // draw example images here
  });

  if (!isDevMode) {
    forceRedirect(Page.MENU);
    return <></>;
  }

  return (
    <main className="development">
      <h2>Development Menu</h2>

      <div className="content glass-scrollbar">
        <h3>Asteroid SVG Generation</h3>
        <section>
          <AsteroidSVGGenerator blueprint={regularAsteroidBlueprint} />
          <AsteroidSVGGenerator blueprint={iceAsteroidBlueprint} size={1.3} />
          <AsteroidSVGGenerator blueprint={ironAsteroidBlueprint} />
          <AsteroidSVGGenerator blueprint={stargrazingAsteroidBlueprint} />
          <AsteroidSVGGenerator blueprint={activeAsteroidBlueprint} />
          <AsteroidSVGGenerator blueprint={magneticAsteroidBlueprint} />
          <AsteroidSVGGenerator blueprint={opalAsteroidBlueprint} />
          <AsteroidSVGGenerator blueprint={platinumAsteroidBlueprint} />
        </section>

        <h3>Example image canvas</h3>
        <canvas id="example-images" ref={canvasRef} width={canvasWidth} height={canvasHeight}></canvas>
      </div>

      <NavLink className="button back-button blur-background" to={Page.MENU}>
        Back to Menu
      </NavLink>
    </main>
  );
}
