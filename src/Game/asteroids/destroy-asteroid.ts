import { GameState } from '../core';
import { explode } from '../entities';
import { Asteroid, AsteroidType } from './asteroid';
import { onIceAsteroidDestroyed, onPlatinumAsteroidDestroyed } from './level-2';
import { onSnowballAsteroidDestroyed } from './level-3';

const EXPLOSION_COLOR_MAP: Partial<Record<AsteroidType, string>> = {
  [AsteroidType.ACTIVE]: '#b3f386'
};

const ASTEROID_TYPES_NOT_COUNTING_TOWARDS_STATISTICS = [AsteroidType.ICE_SHARD];

export function destroyAsteroid(
  asteroid: Asteroid,
  state: GameState,
  explosionRadiusMultiplier = 1,
  explosionColor?: string
): boolean {
  if (asteroid.type === AsteroidType.IRON) {
    return false;
  }

  explode(
    state,
    asteroid.x,
    asteroid.y,
    asteroid.r * explosionRadiusMultiplier,
    explosionColor ?? EXPLOSION_COLOR_MAP[asteroid.type]
  );

  if (!ASTEROID_TYPES_NOT_COUNTING_TOWARDS_STATISTICS.includes(asteroid.type)) {
    state.statistics.asteroidsDestroyed++;
  }

  if (asteroid.type === AsteroidType.ICE) {
    onIceAsteroidDestroyed(asteroid, state);
  } else if (asteroid.type === AsteroidType.CHRISTMAS_SNOWBALL) {
    onSnowballAsteroidDestroyed(asteroid, state);
  } else if (asteroid.type === AsteroidType.PLATINUM) {
    onPlatinumAsteroidDestroyed(asteroid, state);
  }

  asteroid.active = false;

  return true;
}
