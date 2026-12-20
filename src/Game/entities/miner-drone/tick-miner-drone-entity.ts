import {
  type Asteroid,
  carveAsteroid,
  destroyAsteroid,
  hasIronImmunity,
  pushAsteroid
} from 'spaceship-survival-3/Game/asteroids';
import type { GameState } from 'spaceship-survival-3/Game/core';
import { clamp, randomAngle } from 'spaceship-survival-3/Game/utils';
import { explode } from 'spaceship-survival-3/Game/visual-effects';
import { entityGlobalConstants } from '../entity-global-constants';
import { getDistanceToAsteroid } from '../hit-tests';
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
/** How big the bite it takes out of an asteroid is, compared with the drone's own radius. */
const MINER_DRONE_CARVE_SIZE = 1.3;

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

/**
 * The drone in drill mode flies up, fast. The first asteroid its outline touches, it starts boring into, slowly. When it
 * is level with the middle of the asteroid, it has reached the centre if it is in the middle sideways: the asteroid
 * explodes, the other asteroids around it are pushed back, and the drone is used up. If not, it cuts the asteroid
 * in two along its path and flies on, fast again, to the next one. An iron asteroid crushes it.
 */
function tickDrillingDrone(drone: MinerDrone, state: GameState, deltaTime: number): void {
  drone.timeSinceLastDrill += deltaTime;

  const drillTargets: Asteroid[] = [];

  for (const asteroid of state.asteroids) {
    if (!asteroid.active) {
      continue;
    }

    const distance = getDistanceToAsteroid(asteroid, drone.x, drone.y);
    if (distance <= drone.r) {
      drillTargets.push(asteroid);

      if (!drone.drilledBefore.has(asteroid)) {
        drone.drilledBefore.add(asteroid);
        asteroid.velocity -= MINER_DRONE_DRILL_ASTEROID_SLOW;
      }
    }
  }

  if (!drillTargets.length) {
    drone.y -= MINER_DRONE_DRILL_FLY_SPEED * deltaTime;

    if (
      drone.timeSinceLastDrill >= entityGlobalConstants.minerDrone.drillStopTime &&
      drone.y < -MINER_DRONE_OFFSCREEN_MARGIN
    ) {
      drone.active = false;
      return;
    }
  } else {
    drone.y -= MINER_DRONE_DRILL_SPEED * deltaTime;
  }

  for (const target of drillTargets) {
    // Whenever it touches the outline it bites a hole out of it. Inside the rock the outline is soon ahead of it again, so it digs a tunnel.
    if (getDistanceToAsteroid(target, drone.x, drone.y) <= drone.r) {
      const { didDrill } = carveAsteroid(
        target,
        drone.x,
        drone.y,
        drone.r * MINER_DRONE_CARVE_SIZE,
        state,
        MINER_DRONE_EXPLOSION_MULTIPLIER
      );

      if (didDrill) {
        drone.timeSinceLastDrill = 0;
      }

      if (!target.active) {
        continue;
      }
    }

    // Still on its way in: the centre is above it
    if (drone.y > target.y) {
      continue;
    }

    const tolerance = Math.max(MINER_DRONE_DRILL_CENTER_TOLERANCE_MIN, target.r * MINER_DRONE_DRILL_CENTER_TOLERANCE);
    if (!hasIronImmunity(target) && Math.abs(drone.x - target.x) <= tolerance) {
      blowUpAtCenter(drone, target, state);
      continue;
    }
  }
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
