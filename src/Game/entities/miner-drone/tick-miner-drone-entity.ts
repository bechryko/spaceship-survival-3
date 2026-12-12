import { type Asteroid, AsteroidType, destroyAsteroid, pushAsteroid } from 'spaceship-survival-3/Game/asteroids';
import type { GameState } from 'spaceship-survival-3/Game/core';
import { clamp, randomAngle } from 'spaceship-survival-3/Game/utils';
import { explode } from '../explosion/explode';
import { getDistanceToAsteroid } from '../hit-tests';
import { cutAsteroid } from '../particle-beam/asteroid-cutting';
import type { MinerDrone } from './miner-drone-entity';

const MINER_DRONE_EXPLOSION_MULTIPLIER = 1;
const MINER_DRONE_CRUSHED_EXPLOSION_RADIUS = 70;

const MINER_DRONE_DRILL_TEETH_SPEED = 40;
const MINER_DRONE_TEETH_ACCELERATION = 15;

const MINER_DRONE_DRILL_FLY_SPEED = 300;
const MINER_DRONE_DRILL_SPEED = 150;
const MINER_DRONE_DRILL_CENTER_TOLERANCE = 0.25;
const MINER_DRONE_DRILL_CENTER_TOLERANCE_MIN = 15;
const MINER_DRONE_DRILL_EXPLOSION_MULTIPLIER = 1.4;
const MINER_DRONE_DRILL_BLAST_PUSH_SPEED = 150;
const MINER_DRONE_DRILL_BLAST_MIN_STRENGTH = 0.25;
const MINER_DRONE_OFFSCREEN_MARGIN = 40;

const MINER_DRONE_DRILL_ASTEROID_SLOW = 85;

export function tickMinerDrone(drone: MinerDrone, state: GameState, deltaTime: number): void {
  drone.age += deltaTime;

  const wantedSpeed = drone.isDrilling ? MINER_DRONE_DRILL_TEETH_SPEED : 0;
  const change = MINER_DRONE_TEETH_ACCELERATION * deltaTime;
  drone.teethSpeed += clamp(wantedSpeed - drone.teethSpeed, -change, change);
  drone.teethAngle += drone.teethSpeed * deltaTime;

  if (drone.isDrilling) {
    tickDrillingDrone(drone, state, deltaTime);
  } else {
    tickSittingDrone(drone, state);
  }
}

function tickSittingDrone(drone: MinerDrone, state: GameState): void {
  for (const asteroid of state.asteroids) {
    if (!asteroid.active || getDistanceToAsteroid(asteroid, drone.x, drone.y) > drone.r) {
      continue;
    }

    if (!destroyAsteroid(asteroid, state, MINER_DRONE_EXPLOSION_MULTIPLIER)) {
      explodeDrone(drone, state, MINER_DRONE_CRUSHED_EXPLOSION_RADIUS);
      return;
    }

    if (asteroid.sizeLevel < 3) {
      drone.durability--;

      if (drone.durability <= 0) {
        explodeDrone(drone, state, MINER_DRONE_CRUSHED_EXPLOSION_RADIUS);
      }
    }
  }
}

function tickDrillingDrone(drone: MinerDrone, state: GameState, deltaTime: number): void {
  // Something else may have destroyed the asteroid it was boring into
  if (drone.drillTarget && !drone.drillTarget.active) {
    delete drone.drillTarget;
  }

  if (!drone.drillTarget) {
    drone.y -= MINER_DRONE_DRILL_FLY_SPEED * deltaTime;

    if (drone.y < -MINER_DRONE_OFFSCREEN_MARGIN) {
      drone.active = false;
      return;
    }

    // The first asteroid it touches (the closest, if it touches several at once)
    let touched: Asteroid | null = null;
    let touchedDistance = Infinity;
    for (const asteroid of state.asteroids) {
      if (!asteroid.active || drone.drilled.has(asteroid)) {
        continue;
      }

      const distance = getDistanceToAsteroid(asteroid, drone.x, drone.y);
      if (distance <= drone.r && distance < touchedDistance) {
        touched = asteroid;
        touchedDistance = distance;
      }
    }

    if (!touched) {
      return;
    }

    drone.drillTarget = touched;
    touched.velocity -= MINER_DRONE_DRILL_ASTEROID_SLOW;
  } else {
    drone.y -= MINER_DRONE_DRILL_SPEED * deltaTime;
  }

  const target = drone.drillTarget;

  // Still on its way in: the centre is above it
  if (drone.y > target.y) {
    return;
  }

  const tolerance = Math.max(MINER_DRONE_DRILL_CENTER_TOLERANCE_MIN, target.r * MINER_DRONE_DRILL_CENTER_TOLERANCE);
  if (target.type !== AsteroidType.IRON && Math.abs(drone.x - target.x) <= tolerance) {
    blowUpAtCenter(drone, target, state);
    return;
  }

  // Not in the middle: it cuts through, and flies on
  drone.drilled.add(target);
  const result = cutAsteroid(target, { x: drone.x, y: drone.y, angle: 0 }, state, MINER_DRONE_EXPLOSION_MULTIPLIER);
  if (result) {
    for (const piece of result.pieces) {
      drone.drilled.add(piece);
    }
  }

  delete drone.drillTarget;
}

function blowUpAtCenter(drone: MinerDrone, target: Asteroid, state: GameState): void {
  const { x, y } = target;
  destroyAsteroid(target, state, MINER_DRONE_DRILL_EXPLOSION_MULTIPLIER);

  for (const other of state.asteroids) {
    if (other === target || !other.active) {
      continue;
    }

    const distance = getDistanceToAsteroid(other, x, y);
    const blastRadius = target.r * MINER_DRONE_DRILL_EXPLOSION_MULTIPLIER;
    if (distance > blastRadius) {
      continue;
    }

    const strength =
      MINER_DRONE_DRILL_BLAST_MIN_STRENGTH + (1 - MINER_DRONE_DRILL_BLAST_MIN_STRENGTH) * (1 - distance / blastRadius);
    const angle = other.x === x && other.y === y ? randomAngle() : Math.atan2(other.y - y, other.x - x);
    pushAsteroid(other, state, MINER_DRONE_DRILL_BLAST_PUSH_SPEED * strength, angle);
  }

  drone.active = false;
}

function explodeDrone(drone: MinerDrone, state: GameState, explosionRadius: number): void {
  drone.active = false;
  explode(state, drone.x, drone.y, explosionRadius);
}
