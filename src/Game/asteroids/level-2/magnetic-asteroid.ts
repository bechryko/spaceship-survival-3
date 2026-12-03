import type { GameState } from 'spaceship-survival-3/Game/core';
import { EntityType } from 'spaceship-survival-3/Game/entities';
import { AsteroidType, type Asteroid } from '../asteroid';

const PULLABLE_ASTEROID_TYPES = new Set([AsteroidType.MAGNETIC, AsteroidType.IRON]);
const ASTEROID_PULL_MOVEMENT = 25;

const ENTITY_PULL_MOVEMENT = 70;

export function tickMagneticAsteroid(asteroid: Asteroid, state: GameState, deltaTime: number): void {
  for (const other of state.asteroids) {
    if (!other.active || other === asteroid || !PULLABLE_ASTEROID_TYPES.has(other.type)) {
      continue;
    }

    pull(other, asteroid, ASTEROID_PULL_MOVEMENT, deltaTime);
  }

  for (const entity of state.entities) {
    if (
      !entity.active ||
      !(entity.type === EntityType.ROCKET || (entity.type === EntityType.SCIENCE_PROBE && entity.phase !== 'analyzing'))
    ) {
      continue;
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    pull(entity as any, asteroid, ENTITY_PULL_MOVEMENT, deltaTime);
  }
}

function pull(
  pullableObject: { x: number; y: number },
  asteroid: Asteroid,
  pullDistance: number,
  deltaTime: number
): void {
  const angle = Math.atan2(pullableObject.y - asteroid.y, pullableObject.x - asteroid.x);
  const pullX = Math.cos(angle) * pullDistance * deltaTime;
  const pullY = Math.sin(angle) * pullDistance * deltaTime;

  pullableObject.x -= pullX;
  pullableObject.y -= pullY;
}
