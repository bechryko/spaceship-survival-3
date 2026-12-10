import {
  type Asteroid,
  AsteroidType,
  destroyAsteroid,
  getAsteroidPolygon,
  pushAsteroid
} from 'spaceship-survival-3/Game/asteroids';
import type { GameState } from 'spaceship-survival-3/Game/core';
import { AbilityClass, abilityGlobalConstants } from 'spaceship-survival-3/Game/spaceships';
import { BOUNDING_MARGIN, polygonIntersectsRect } from '../hit-tests';
import type { Laser } from './laser-entity';

interface LaserBeam {
  x: number;
  width: number;
  bottomY: number;
}

const LASER_EXPLOSION_RADIUS_MULTIPLIER = 1.1;
const LASER_TOP_ASTEROID_INSET = 5;
const LASER_PUSH_FORCE = 120;

export function tickLaser(laser: Laser, deltaTime: number, state: GameState): void {
  if (!laser.owner.alive) {
    laser.active = false;
    return;
  }

  const laserStats = abilityGlobalConstants[AbilityClass.DESTROYER].e;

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

      if (asteroid.active) {
        const angle = Math.atan2(asteroid.y - laser.topY, asteroid.x - beam.x);

        pushAsteroid(asteroid, state, LASER_PUSH_FORCE * deltaTime, angle);
      }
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
    topY = Math.max(topY, Math.min(span.maxY, beam.bottomY)) - LASER_TOP_ASTEROID_INSET;
  }

  return topY;
}

function getAsteroidSpanInBeam(asteroid: Asteroid, beam: LaserBeam): { minY: number; maxY: number } | null {
  const left = beam.x - beam.width / 2;
  const right = beam.x + beam.width / 2;
  const bound = asteroid.r * BOUNDING_MARGIN;
  if (asteroid.x + bound < left || asteroid.x - bound > right) {
    return null;
  }

  const polygon = getAsteroidPolygon(asteroid);
  let minY = Infinity;
  let maxY = -Infinity;
  const include = (y: number) => {
    minY = Math.min(minY, y);
    maxY = Math.max(maxY, y);
  };

  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, yi] = polygon[i];
    const [xj, yj] = polygon[j];

    // Corners inside the column
    if (xi >= left && xi <= right) {
      include(yi);
    }

    // Where this edge crosses the column's left and right sides
    for (const side of [left, right]) {
      if (xi < side !== xj < side) {
        include(yi + ((side - xi) / (xj - xi)) * (yj - yi));
      }
    }
  }

  return minY <= maxY ? { minY, maxY } : null;
}

/** A beam that only just touches the edge of an asteroid doesn't count as a hit. */
const LASER_TOUCH_TOLERANCE = 0.01;

function isAsteroidHitByLaser(asteroid: Asteroid, beam: LaserBeam, topY: number): boolean {
  const half = beam.width / 2;
  const bound = asteroid.r * BOUNDING_MARGIN;
  if (Math.abs(asteroid.x - beam.x) > bound + half || asteroid.y + bound < topY || asteroid.y - bound > beam.bottomY) {
    return false;
  }

  const top = topY + LASER_TOUCH_TOLERANCE;
  if (top >= beam.bottomY) {
    return false;
  }

  return polygonIntersectsRect(getAsteroidPolygon(asteroid), beam.x - half, top, beam.x + half, beam.bottomY);
}
