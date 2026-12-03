import { GameState } from 'spaceship-survival-3/Game/core';
import { between, randomAngle } from 'spaceship-survival-3/Game/utils';
import { Asteroid } from '../asteroid';
import { createIceShardBlueprint } from '../asteroid-blueprints';
import { asteroidGlobalConstants } from '../asteroid-global-constants';
import { pushAsteroid, spawnAsteroid } from '../modify-asteroid';

const ICE_ASTEROID_ICE_SHARD_MIN_VELOCITY = 45;
const ICE_ASTEROID_ICE_SHARD_MAX_VELOCITY = 75;

export function tickIceAsteroid(asteroid: Asteroid, state: GameState, deltaTime: number): void {
  asteroid.data.iceShardBreakOffTimer! = Math.max(0, asteroid.data.iceShardBreakOffTimer! - deltaTime);

  if (asteroid.data.iceShardBreakOffTimer! === 0) {
    asteroid.data.iceShardBreakOffTimer! = between(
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
