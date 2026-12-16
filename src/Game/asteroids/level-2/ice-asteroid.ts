import { GameState } from 'spaceship-survival-3/Game/core';
import { between, randomAngle } from 'spaceship-survival-3/Game/utils';
import { Asteroid } from '../asteroid';
import { createIceShardBlueprint } from '../asteroid-blueprints';
import { asteroidGlobalConstants } from '../asteroid-global-constants';
import { pushAsteroid, spawnAsteroid } from '../modify-asteroid';

// =====================================================================================
// Tick
// =====================================================================================

const ICE_ASTEROID_ICE_SHARD_MIN_VELOCITY = 45;
const ICE_ASTEROID_ICE_SHARD_MAX_VELOCITY = 75;

export function tickIceAsteroid(asteroid: Asteroid, state: GameState, deltaTime: number): void {
  if (asteroid.data.iceShardBreakOffTimer === undefined) {
    return;
  }

  asteroid.data.iceShardBreakOffTimer = Math.max(0, asteroid.data.iceShardBreakOffTimer! - deltaTime);

  if (asteroid.data.iceShardBreakOffTimer === 0) {
    asteroid.data.iceShardBreakOffTimer = between(
      asteroidGlobalConstants.iceAsteroid.minBreakOffTime,
      asteroidGlobalConstants.iceAsteroid.maxBreakOffTime,
      { floor: false }
    );

    const iceShard = spawnAsteroid(state, false, {
      blueprint: createIceShardBlueprint(asteroid),
      x: asteroid.x,
      y: asteroid.y,
      velocity: asteroid.velocity,
      notPrimaryAsteroid: true
    });
    pushAsteroid(
      iceShard,
      state,
      between(ICE_ASTEROID_ICE_SHARD_MIN_VELOCITY, ICE_ASTEROID_ICE_SHARD_MAX_VELOCITY),
      randomAngle()
    );
  }
}

// =====================================================================================
// Destroyed
// =====================================================================================

const ICE_ASTEROID_MAX_SHARD_DISTANCE_MULTIPLIER = 0.6;
const ICE_ASTEROID_MIN_SHARD_SPEED = 20;
const ICE_ASTEROID_MAX_SHARD_SPEED = 150;

export function onIceAsteroidDestroyed(asteroid: Asteroid, state: GameState): void {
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
