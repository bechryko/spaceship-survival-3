import { Asteroid, AsteroidType, destroyAsteroid } from 'spaceship-survival-3/Game/asteroids';
import { GameState } from 'spaceship-survival-3/Game/core';
import { AbilityAlmanac, AbilityClass } from 'spaceship-survival-3/Game/spaceships';
import { LaserBeam, getAsteroidSpanInBeam, isAsteroidHitByLaser } from '../hit-tests';
import type { Laser } from './laser-entity';

const LASER_EXPLOSION_RADIUS_MULTIPLIER = 1.1;

export function tickLaser(laser: Laser, deltaTime: number, state: GameState): void {
  if (!laser.owner.alive) {
    laser.active = false;
    return;
  }

  const laserStats = AbilityAlmanac[AbilityClass.GUNSHIP].e;

  laser.timeLeft = Math.max(0, laser.timeLeft - deltaTime);

  const beam: LaserBeam = {
    x: laser.owner.x + laserStats.sideXOffset,
    width: laser.width,
    bottomY: laser.owner.y + laserStats.launchYOffset
  };
  laser.topY = getLaserTopY(beam, state.asteroids);

  for (let i = state.asteroids.length - 1; i >= 0; i--) {
    const asteroid = state.asteroids[i];
    if (!asteroid.active) {
      continue;
    }

    if (isAsteroidHitByLaser(asteroid, beam, laser.topY)) {
      destroyAsteroid(asteroid, state, LASER_EXPLOSION_RADIUS_MULTIPLIER);
    }
  }

  if (laser.timeLeft === 0) {
    laser.active = false;
  }
}

function getLaserTopY(beam: LaserBeam, asteroids: Asteroid[]): number {
  let topY = 0;

  for (const asteroid of asteroids) {
    if (!asteroid.active || asteroid.type !== AsteroidType.IRON) {
      continue;
    }

    // The part of the iron asteroid's outline inside the beam's column
    const span = getAsteroidSpanInBeam(asteroid, beam);
    const isBelowEmitter = span !== null && span.minY > beam.bottomY; // already flew past the ship
    if (!span || isBelowEmitter) {
      continue;
    }

    // The beam stops at the lowest point of that part
    topY = Math.max(topY, Math.min(span.maxY, beam.bottomY));
  }

  return topY;
}
