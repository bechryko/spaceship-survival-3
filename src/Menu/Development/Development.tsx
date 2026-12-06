import './Development.css';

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
      </div>

      <NavLink className="button back-button blur-background" to={Page.MENU}>
        Back to Menu
      </NavLink>
    </main>
  );
}
