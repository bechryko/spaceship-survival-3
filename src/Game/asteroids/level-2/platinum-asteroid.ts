import type { GameState } from 'spaceship-survival-3/Game/core';
import { EntityType, PlatinumPiece, spawnEntity } from 'spaceship-survival-3/Game/entities';
import { between, randomPointInCircle } from 'spaceship-survival-3/Game/utils';
import type { Asteroid } from '../asteroid';
import { asteroidGlobalConstants } from '../asteroid-global-constants';

const PLATINUM_ASTEROID_MIN_PIECE_RELEASE = 12;
const PLATINUM_ASTEROID_MAX_PIECE_RELEASE = 20;
const PLATINUM_ASTEROID_MAX_DISTANCE_MULTIPLIER = 0.85;

const PLATINUM_PIECE_MAX_SPEED = 40;

export function onPlatinumAsteroidDestroyed(asteroid: Asteroid, state: GameState): void {
  for (let i = 0; i < between(PLATINUM_ASTEROID_MIN_PIECE_RELEASE, PLATINUM_ASTEROID_MAX_PIECE_RELEASE); i++) {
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
