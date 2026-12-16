import { type Asteroid, destroyAsteroid, getAsteroidPolygon } from 'spaceship-survival-3/Game/asteroids';
import type { GameState } from 'spaceship-survival-3/Game/core';
import type { Point } from 'spaceship-survival-3/Game/models';
import type { Spaceship } from 'spaceship-survival-3/Game/spaceships';
import { entityGlobalConstants } from '../entity-global-constants';
import { getNearestOutlinePoint } from '../hit-tests';
import type { BoltVariant, ElectricStrike, Overcharge } from './overcharge-entity';

/** A move longer than this in one tick is a jump, like a respawn, and doesn't charge the coils. */
const COIL_OVERCHARGE_MAX_COUNTED_MOVE = 120;
const COIL_OVERCHARGE_EXPLOSION_MULTIPLIER = 1.2;
const COIL_OVERCHARGE_STRIKE_DURATION = 0.4;

const COIL_OVERCHARGE_BOLT_PASSES = 5;
const COIL_OVERCHARGE_BOLT_WANDER = 0.16; // of its length, at first
const COIL_OVERCHARGE_BOLT_VARIANTS = 3;
const COIL_OVERCHARGE_BOLT_BRANCHES = 3;

export function tickOvercharge(overcharge: Overcharge, state: GameState, deltaTime: number): void {
  overcharge.animation += deltaTime;

  for (const strike of overcharge.strikes) {
    strike.age += deltaTime;
  }
  overcharge.strikes = overcharge.strikes.filter(strike => strike.age < COIL_OVERCHARGE_STRIKE_DURATION);

  const { owner } = overcharge;
  const position: Point = [owner.x, owner.y];

  if (!owner.alive) {
    overcharge.previousPosition = position;
    return;
  }

  if (overcharge.previousPosition) {
    const moved = Math.hypot(
      position[0] - overcharge.previousPosition[0],
      position[1] - overcharge.previousPosition[1]
    );
    if (moved <= COIL_OVERCHARGE_MAX_COUNTED_MOVE) {
      overcharge.charge += moved;
    }
  }
  overcharge.previousPosition = position;

  if (overcharge.charge < entityGlobalConstants.overcharge.maxCharge) {
    return;
  }

  const target = findStrikeTarget(state, owner);
  if (!target) {
    overcharge.charge = entityGlobalConstants.overcharge.maxCharge;
    return;
  }

  destroyAsteroid(target.asteroid, state, COIL_OVERCHARGE_EXPLOSION_MULTIPLIER);
  overcharge.strikes.push(createStrike([owner.x, owner.y], target.point));
  overcharge.charge -= entityGlobalConstants.overcharge.maxCharge;
}

function findStrikeTarget(state: GameState, owner: Spaceship): { asteroid: Asteroid; point: Point } | null {
  let best: { asteroid: Asteroid; point: Point } | null = null;
  let bestDistance = Infinity;

  for (const asteroid of state.asteroids) {
    if (!asteroid.active || asteroid.y >= owner.y) {
      continue;
    }

    const point = getNearestOutlinePoint(getAsteroidPolygon(asteroid), owner.x, owner.y);
    const distance = Math.hypot(point[0] - owner.x, point[1] - owner.y);
    if (distance < bestDistance) {
      best = { asteroid, point };
      bestDistance = distance;
    }
  }

  return best;
}

function createStrike(from: Point, target: Point): ElectricStrike {
  return {
    age: 0,
    target,
    variants: Array.from({ length: COIL_OVERCHARGE_BOLT_VARIANTS }, () => createBolt(from, target))
  };
}

function createBolt(from: Point, to: Point): BoltVariant {
  const main = createJaggedLine(from, to, COIL_OVERCHARGE_BOLT_PASSES, COIL_OVERCHARGE_BOLT_WANDER);
  const direction = Math.atan2(to[1] - from[1], to[0] - from[0]);
  const branches: Point[][] = [];

  for (let i = 0; i < COIL_OVERCHARGE_BOLT_BRANCHES; i++) {
    const start = main[Math.floor(main.length * (0.15 + 0.65 * Math.random()))];
    const angle = direction + (Math.random() < 0.5 ? -1 : 1) * (0.35 + 0.6 * Math.random());
    const length = Math.hypot(to[0] - from[0], to[1] - from[1]) * (0.12 + 0.18 * Math.random());
    branches.push(
      createJaggedLine(start, [start[0] + Math.cos(angle) * length, start[1] + Math.sin(angle) * length], 3, 0.2)
    );
  }

  return { main, branches };
}

function createJaggedLine(from: Point, to: Point, passes: number, wander: number): Point[] {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const normalX = length === 0 ? 0 : -(to[1] - from[1]) / length;
  const normalY = length === 0 ? 0 : (to[0] - from[0]) / length;
  let points: Point[] = [from, to];
  let offset = length * wander;

  for (let pass = 0; pass < passes; pass++) {
    const next: Point[] = [points[0]];
    for (let i = 0; i < points.length - 1; i++) {
      const push = (Math.random() * 2 - 1) * offset;
      next.push([
        (points[i][0] + points[i + 1][0]) / 2 + normalX * push,
        (points[i][1] + points[i + 1][1]) / 2 + normalY * push
      ]);
      next.push(points[i + 1]);
    }
    points = next;
    offset *= 0.55;
  }

  return points;
}
