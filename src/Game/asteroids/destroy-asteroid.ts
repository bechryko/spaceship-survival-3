import { GameState } from '../core';
import { explode } from '../entities';
import { between, randomAngle } from '../utils';
import { Asteroid, AsteroidType } from './asteroid';
import { createIceShardBlueprint, iceAsteroidBlueprint } from './asteroid-blueprints';
import { asteroidGlobalConstants } from './asteroid-global-constants';
import { pushAsteroid, spawnAsteroid } from './modify-asteroid';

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
  }

  asteroid.active = false;

  return true;
}

const ICE_ASTEROID_MAX_SHARD_DISTANCE_MULTIPLIER = 0.6;
const ICE_ASTEROID_MIN_SHARD_SPEED = 20;
const ICE_ASTEROID_MAX_SHARD_SPEED = 150;

function onIceAsteroidDestroyed(asteroid: Asteroid, state: GameState): void {
  for (
    let i = 0;
    i <
    between(
      asteroidGlobalConstants.iceAsteroid.minDestructionShardRelease,
      asteroidGlobalConstants.iceAsteroid.maxDestructionShardRelease
    );
    i++
  ) {
    const angle = randomAngle();
    const distanceMultiplier = Math.min(
      between(0, 1, { squaredDistribution: true, floor: false }),
      ICE_ASTEROID_MAX_SHARD_DISTANCE_MULTIPLIER
    );
    const distance = asteroid.r * distanceMultiplier;

    const iceShard = spawnAsteroid(state, false, {
      blueprint: createIceShardBlueprint(asteroid),
      x: asteroid.x + Math.cos(angle) * distance,
      y: asteroid.y + Math.sin(angle) * distance,
      velocity: asteroid.velocity,
      notPrimaryAsteroid: true
    });
    pushAsteroid(
      iceShard,
      state,
      between(ICE_ASTEROID_MIN_SHARD_SPEED, ICE_ASTEROID_MAX_SHARD_SPEED) * distanceMultiplier,
      angle
    );
  }
}

const SNOWBALL_MAX_ICE_ASTEROID_DISTANCE_MULTIPLIER = 0.5;
const SNOWBALL_MIN_ICE_ASTEROID_SPEED = 75;
const SNOWBALL_MAX_ICE_ASTEROID_SPEED = 175;

function onSnowballAsteroidDestroyed(asteroid: Asteroid, state: GameState): void {
  for (
    let i = 0;
    i <
    between(
      asteroidGlobalConstants.christmasSnowball.minDestructionIceRelease,
      asteroidGlobalConstants.christmasSnowball.maxDestructionIceRelease
    );
    i++
  ) {
    const angle = randomAngle();
    const distanceMultiplier = Math.min(
      between(0, 1, { squaredDistribution: true, floor: false }),
      SNOWBALL_MAX_ICE_ASTEROID_DISTANCE_MULTIPLIER
    );
    const distance = asteroid.r * distanceMultiplier;

    const iceAsteroid = spawnAsteroid(state, false, {
      blueprint: iceAsteroidBlueprint,
      x: asteroid.x + Math.cos(angle) * distance,
      y: asteroid.y + Math.sin(angle) * distance,
      velocity: asteroid.velocity
    });
    pushAsteroid(
      iceAsteroid,
      state,
      between(SNOWBALL_MIN_ICE_ASTEROID_SPEED, SNOWBALL_MAX_ICE_ASTEROID_SPEED) * distanceMultiplier,
      angle
    );
  }
}
