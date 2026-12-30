import { destroyAsteroid } from 'spaceship-survival-3/Game/asteroids';
import type { GameState } from 'spaceship-survival-3/Game/core';
import { explode } from 'spaceship-survival-3/Game/visual-effects';
import { entityGlobalConstants } from '../entity-global-constants';
import { findFirstContact } from '../hit-tests';
import type { EjectedWing } from './ejected-wing-entity';

export function tickEjectedWing(wing: EjectedWing, deltaTime: number, state: GameState): void {
  const { speed, radius, explosionRadiusMultiplier, bounceExplosionRadius } = entityGlobalConstants.ejectedWing;

  const fromY = wing.y;
  wing.y -= speed * deltaTime;
  wing.age += deltaTime;

  const contact = findFirstContact(wing.x, fromY, wing.y, radius, state.asteroids);
  if (contact) {
    const success = destroyAsteroid(state.asteroids[contact.index], state, explosionRadiusMultiplier);
    if (!success) {
      explode(state, wing.x, contact.y, bounceExplosionRadius);
    }

    wing.active = false;
    return;
  }

  const wingSize = Math.max(...wing.polygon.map(([x, y]) => Math.hypot(x, y)));
  if (wing.y < -wingSize) {
    wing.active = false;
  }
}
