import type { GameState } from '../core';
import { AbilityClass, creditScavenging, findEffect, SpaceshipEffectType } from '../spaceships';
import { explode } from '../visual-effects';
import { type Asteroid, AsteroidType } from './asteroid';
import { hasIronImmunity, onIceAsteroidDestroyed, onPlatinumAsteroidDestroyed } from './level-2';
import { onSnowballAsteroidDestroyed } from './level-3';

const EXPLOSION_COLOR_MAP: Partial<Record<AsteroidType, string>> = {
  [AsteroidType.ACTIVE]: '#b3f386'
};

export const ASTEROID_SCORE_VALUE: Record<AsteroidType, number> = {
  [AsteroidType.REGULAR]: 1,
  [AsteroidType.ICE]: 3,
  [AsteroidType.IRON]: 10,
  [AsteroidType.STARGRAZING]: 15,
  [AsteroidType.ACTIVE]: 4,
  [AsteroidType.MAGNETIC]: 4,
  [AsteroidType.OPAL]: 3,
  [AsteroidType.PLATINUM]: 2,
  [AsteroidType.ICE_SHARD]: 0,
  [AsteroidType.CHRISTMAS_SNOWBALL]: 15,
  [AsteroidType.CHRISTMAS_BULB]: 0
};

const ASTEROID_TYPES_NOT_COUNTING_TOWARDS_STATISTICS = [AsteroidType.ICE_SHARD, AsteroidType.CHRISTMAS_BULB];

export function destroyAsteroid(
  asteroid: Asteroid,
  state: GameState,
  explosionRadiusMultiplier = 1,
  explosionColor?: string,
  ignoreIronImmunity = false
): boolean {
  if (!ignoreIronImmunity && hasIronImmunity(asteroid)) {
    return false;
  }

  explode(
    state,
    asteroid.x,
    asteroid.y,
    asteroid.r * explosionRadiusMultiplier,
    explosionColor ?? EXPLOSION_COLOR_MAP[asteroid.type]
  );

  const sizeMultiplier = 1 / 2 ** (asteroid.sizeLevel - 1);
  if (!ASTEROID_TYPES_NOT_COUNTING_TOWARDS_STATISTICS.includes(asteroid.type)) {
    state.statistics.asteroidsDestroyed += sizeMultiplier;

    for (const player of state.players) {
      if (
        player.alive &&
        player.abilities.profile.abilityClass === AbilityClass.CRAFTSMEN &&
        findEffect(player, SpaceshipEffectType.SCAVENGE)
      ) {
        creditScavenging(player, sizeMultiplier);
      }
    }
  }
  state.statistics.bonusScore.asteroidsDestroyed += ASTEROID_SCORE_VALUE[asteroid.type] * sizeMultiplier;

  if (!asteroid.disabled) {
    if (asteroid.type === AsteroidType.ICE) {
      onIceAsteroidDestroyed(asteroid, state);
    } else if (asteroid.type === AsteroidType.CHRISTMAS_SNOWBALL) {
      onSnowballAsteroidDestroyed(asteroid, state);
    } else if (asteroid.type === AsteroidType.PLATINUM) {
      onPlatinumAsteroidDestroyed(asteroid, state);
    }
  }

  asteroid.active = false;

  return true;
}
