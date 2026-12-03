import type { GameState } from '../core';
import type { HSLColor, Range } from '../models';
import { clamp01, getNumberOrRangeValue, hslToHex } from '../utils';
import { type Asteroid, type AsteroidData, AsteroidType } from './asteroid';
import { asteroidGlobalConstants } from './asteroid-global-constants';
import type { AsteroidShape } from './asteroid-hitbox';
import { AsteroidCreationModifiers, createAsteroid } from './create-asteroid';
import { destroyAsteroid } from './destroy-asteroid';

interface AsteroidTransform {
  type?: AsteroidType;
  velocity?: number | Range;
  color?: HSLColor<number | Range>;
  r?: number;
  shape?: AsteroidShape;
  data?: AsteroidData;
}

export function transformAsteroid(asteroid: Asteroid, transform: AsteroidTransform): void {
  if (transform.type !== undefined) {
    asteroid.type = transform.type;
  }
  if (transform.velocity !== undefined) {
    asteroid.velocity = getNumberOrRangeValue(transform.velocity);
  }
  if (transform.color) {
    asteroid.color = {
      hue: getNumberOrRangeValue(transform.color.hue),
      saturation: getNumberOrRangeValue(transform.color.saturation),
      lightness: getNumberOrRangeValue(transform.color.lightness)
    };
  }
  if (transform.r) {
    asteroid.r = transform.r;
  }
  if (transform.shape) {
    asteroid.shape = transform.shape;
  }
  if (transform.data) {
    asteroid.data = transform.data;
  }
}

export function spawnAsteroid(
  state: GameState,
  didSpawnNaturally = true,
  creationModifiers: AsteroidCreationModifiers = {}
): Asteroid {
  const inactiveAsteroid = state.asteroids.find(a => !a.active);
  let asteroid: Asteroid;

  if (inactiveAsteroid) {
    asteroid = createAsteroid(state, didSpawnNaturally, creationModifiers, inactiveAsteroid);
  } else {
    asteroid = createAsteroid(state, didSpawnNaturally, creationModifiers);
    state.asteroids.push(asteroid);
  }

  if (didSpawnNaturally) {
    state.statistics.asteroidsSpawned++;
    state.spawnTimer.spawnTime = getAsteroidSpawnTimer(state.statistics.asteroidsSpawned);
    state.spawnTimer.timer = 0;
  }

  return asteroid;
}

// Difficulty milestone constants
const ASTEROID_SPAWN_SLOW_THRESHOLD = 50;
const ASTEROID_SPAWN_FAST_THRESHOLD = 75;
export const ASTEROID_SPAWN_SLOW_INTERVAL = 1;
export const ASTEROID_SPAWN_FAST_INTERVAL = 0.75;

function getAsteroidSpawnTimer(asteroidsSpawned: number): number {
  const progress =
    (asteroidsSpawned - ASTEROID_SPAWN_SLOW_THRESHOLD) /
    (ASTEROID_SPAWN_FAST_THRESHOLD - ASTEROID_SPAWN_SLOW_THRESHOLD);
  return (
    ASTEROID_SPAWN_SLOW_INTERVAL + (ASTEROID_SPAWN_FAST_INTERVAL - ASTEROID_SPAWN_SLOW_INTERVAL) * clamp01(progress)
  );
}

const IRON_ASTEROID_PUSH_FORCE_MULTIPLIER = 0.25;

export function pushAsteroid(asteroid: Asteroid, state: GameState, force: number, angle: number): void {
  if (asteroid.type === AsteroidType.CHRISTMAS_BULB && force > 0) {
    destroyAsteroid(
      asteroid,
      state,
      asteroidGlobalConstants.christmasBulb.shatterExplosionRadiusMultiplier,
      hslToHex(asteroid.color)
    );
    return;
  }
  if (asteroid.type === AsteroidType.IRON) {
    force *= IRON_ASTEROID_PUSH_FORCE_MULTIPLIER;
  }

  asteroid.velocity += Math.sin(angle) * force;
  asteroid.velocityHorizontal += Math.cos(angle) * force;
}
