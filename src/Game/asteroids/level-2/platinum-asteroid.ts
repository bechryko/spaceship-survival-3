import type { GameState } from 'spaceship-survival-3/Game/core';
import { EntityType, PlatinumPiece, spawnEntity } from 'spaceship-survival-3/Game/entities';
import { between, randomPointInCircle } from 'spaceship-survival-3/Game/utils';
import type { Asteroid } from '../asteroid';
import { asteroidGlobalConstants } from '../asteroid-global-constants';

const PLATINUM_ASTEROID_MIN_R_PIECE_RELEASE_MULTIPLIER = 0.1;
const PLATINUM_ASTEROID_MAX_R_PIECE_RELEASE_MULTIPLIER = 0.125;
const PLATINUM_ASTEROID_MAX_DISTANCE_MULTIPLIER = 0.85;

const PLATINUM_PIECE_MAX_SPEED = 40;

export function onPlatinumAsteroidDestroyed(asteroid: Asteroid, state: GameState): void {
  const pieces = between(
    PLATINUM_ASTEROID_MIN_R_PIECE_RELEASE_MULTIPLIER * asteroid.r,
    PLATINUM_ASTEROID_MAX_R_PIECE_RELEASE_MULTIPLIER * asteroid.r
  );

  for (let i = 0; i < pieces; i++) {
    const distanceMultiplier = between(0, PLATINUM_ASTEROID_MAX_DISTANCE_MULTIPLIER, {
      squaredDistribution: true,
      floor: false
    });
    const distance = asteroid.r * distanceMultiplier;
    const [dx, dy] = randomPointInCircle(distance);
    const x = asteroid.x + dx;
    const y = asteroid.y + dy;

    const angle = Math.PI / 2 + (-dx / distance) * (Math.PI / 12) + (dy / distance) * (Math.PI / 12);
    const horizontalSpeed = asteroid.velocityHorizontal + Math.cos(angle) * PLATINUM_PIECE_MAX_SPEED;
    const verticalSpeed = asteroid.velocity + Math.sin(angle) * PLATINUM_PIECE_MAX_SPEED;

    spawnEntity<PlatinumPiece>(
      {
        type: EntityType.PLATINUM_PIECE,
        x,
        y,
        asteroidRadius: asteroid.r,
        weight: between(
          asteroidGlobalConstants.platinum.pieceMinWeight,
          asteroidGlobalConstants.platinum.pieceMaxWeight
        ),
        horizontalSpeed,
        verticalSpeed
      },
      state
    );
  }
}
