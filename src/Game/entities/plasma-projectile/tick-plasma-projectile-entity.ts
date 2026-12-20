import { destroyAsteroid } from 'spaceship-survival-3/Game/asteroids';
import type { GameState } from 'spaceship-survival-3/Game/core';
import { GAME_HEIGHT, GAME_WIDTH } from 'spaceship-survival-3/Game/game-size';
import type { Point } from 'spaceship-survival-3/Game/models';
import { getDistanceToPath } from 'spaceship-survival-3/Game/utils';
import { entityGlobalConstants } from '../entity-global-constants';
import { BOUNDING_MARGIN, getDistanceToAsteroid } from '../hit-tests';
import type { PlasmaProjectile } from './plasma-projectile-entity';

const PLASMA_PROJECTILE_EXPLOSION_RADIUS_MULTIPLIER = 1.1;

export function tickPlasmaProjectile(projectile: PlasmaProjectile, state: GameState, deltaTime: number): void {
  const { speed, radius, trailLength } = entityGlobalConstants.plasmaProjectile;

  projectile.age += deltaTime;

  const distance = speed * deltaTime;
  const from: Point = [projectile.x, projectile.y];
  const to: Point = [
    projectile.x + Math.sin(projectile.angle) * distance,
    projectile.y - Math.cos(projectile.angle) * distance
  ];

  const steps = Math.max(1, Math.ceil(distance / radius));

  for (const asteroid of state.asteroids) {
    if (
      !asteroid.active ||
      getDistanceToPath(asteroid.x, asteroid.y, from, to) > asteroid.r * BOUNDING_MARGIN + radius
    ) {
      continue;
    }

    for (let step = 0; step <= steps; step++) {
      const t = step / steps;
      const x = from[0] + (to[0] - from[0]) * t;
      const y = from[1] + (to[1] - from[1]) * t;

      if (getDistanceToAsteroid(asteroid, x, y) <= radius) {
        destroyAsteroid(asteroid, state, PLASMA_PROJECTILE_EXPLOSION_RADIUS_MULTIPLIER, undefined, true);
        break;
      }
    }
  }

  projectile.x = to[0];
  projectile.y = to[1];

  const margin = trailLength + radius;
  if (
    projectile.x < -margin ||
    projectile.x > GAME_WIDTH + margin ||
    projectile.y < -margin ||
    projectile.y > GAME_HEIGHT + margin
  ) {
    projectile.active = false;
  }
}
