import { type Asteroid, AsteroidType, destroyAsteroid } from 'spaceship-survival-3/Game/asteroids';
import type { GameState } from 'spaceship-survival-3/Game/core';
import { GAME_HEIGHT } from 'spaceship-survival-3/Game/game-size';
import type { Point } from 'spaceship-survival-3/Game/models';
import { AbilityClass, abilityGlobalConstants } from 'spaceship-survival-3/Game/spaceships';
import { between, chance, clamp01 } from 'spaceship-survival-3/Game/utils';
import type { Entity } from '../entity';
import { entityGlobalConstants } from '../entity-global-constants';
import { EntityType } from '../entity-type';
import { findFirstContact, getDistanceToAsteroid } from '../hit-tests';
import type { ScienceProbe } from './science-probe-entity';

const PROBE_ATTACH_RADIUS = 15;
const PROBE_ACCELERATION = 200;
const PROBE_KNOWLEDGE_NOT_GIVER_ASTEROIDS = new Set([AsteroidType.ICE_SHARD, AsteroidType.CHRISTMAS_BULB]);

const PROBE_ANALYSIS_FREEZE_INTERVAL = 0.1;
const PROBE_ANALYSIS_FREEZE_CHANCE = 0.33;
const PROBE_ANALYSIS_FREEZE_MIN_TIME = 0.2;
const PROBE_ANALYSIS_FREEZE_MAX_TIME = 0.5;
const PROBE_ANALYSIS_MAX_SCAN = 1;

const MAGNETIC_ASTEROID_SIGNAL_INTERFERENCE_CHANCE = 0.5;

export function tickScienceProbe(probe: ScienceProbe, state: GameState, deltaTime: number): void {
  const probeStats = abilityGlobalConstants[AbilityClass.SCIENTIST].q;

  if (probe.currentSpeed !== probe.targetSpeed) {
    const dSpeedSign = Math.sign(probe.targetSpeed - probe.currentSpeed);
    probe.currentSpeed += Math.sign(probe.targetSpeed - probe.currentSpeed) * PROBE_ACCELERATION * deltaTime;

    if (Math.sign(probe.targetSpeed - probe.currentSpeed) !== dSpeedSign) {
      probe.currentSpeed = probe.targetSpeed;
    }
  }

  if (probe.y > GAME_HEIGHT + entityGlobalConstants.scienceProbe.radius + (probe.target?.r ?? 0)) {
    probe.active = false;
  }

  switch (probe.phase) {
    case 'flying': {
      probe.targetSpeed = entityGlobalConstants.scienceProbe.flySpeed;

      const fromY = probe.y;
      probe.y -= entityGlobalConstants.scienceProbe.flySpeed * deltaTime;
      probe.currentSpeed += deltaTime;
      probe.flightTime += deltaTime;

      const contact = findFirstContact(
        probe.x,
        fromY,
        probe.y,
        entityGlobalConstants.scienceProbe.radius,
        state.asteroids
      );
      if (contact) {
        const asteroid = state.asteroids[contact.index];

        if (canAsteroidBeTargeted(probe, asteroid, state.entities)) {
          probe.phase = 'transfer';
          probe.target = asteroid;
        }
      } else if (probe.flightTime >= probeStats.maxFlightTime || probe.y < -40) {
        probe.phase = 'lost';
        probe.lostTime = 0;
      }
      break;
    }

    case 'transfer': {
      probe.targetSpeed = entityGlobalConstants.scienceProbe.transferSpeed;

      const target = probe.target;
      if (!target || !target.active) {
        chainProbe(probe, state);
        break;
      }

      if (
        (probe.x - target.x) ** 2 + (probe.y - target.y) ** 2 <=
        (entityGlobalConstants.scienceProbe.radius + PROBE_ATTACH_RADIUS) ** 2
      ) {
        attachProbe(probe, target, state);
        break;
      }

      const dx = target.x - probe.x;
      const dy = target.y - probe.y;
      const length = Math.hypot(dx, dy) || 1;
      probe.direction = [dx / length, dy / length];
      const step = Math.min(probe.currentSpeed * deltaTime, length);
      probe.x += probe.direction[0] * step;
      probe.y += probe.direction[1] * step;
      break;
    }

    case 'analyzing': {
      const target = probe.target;
      if (!target || !target.active) {
        chainProbe(probe, state, target?.r ?? 0);
        break;
      }

      [probe.x, probe.y] = fromAsteroidSpace(target, probe.attach); // ride along with the asteroid

      const previousProgress = target.scan;
      if (probe.analysisFreezeTime === 0) {
        scanAsteroid(probe, target, deltaTime);
      } else {
        const remainingTime = deltaTime - probe.analysisFreezeTime;
        probe.analysisFreezeTime = Math.max(0, probe.analysisFreezeTime - deltaTime);
        if (remainingTime > 0) {
          scanAsteroid(probe, target, remainingTime);
        }
      }

      if (
        target.type === AsteroidType.MAGNETIC &&
        !target.disabled &&
        Math.floor(previousProgress / PROBE_ANALYSIS_FREEZE_INTERVAL) !==
          Math.floor(target.scan / PROBE_ANALYSIS_FREEZE_INTERVAL) &&
        chance(PROBE_ANALYSIS_FREEZE_CHANCE)
      ) {
        probe.analysisFreezeTime = between(PROBE_ANALYSIS_FREEZE_MIN_TIME, PROBE_ANALYSIS_FREEZE_MAX_TIME, {
          floor: false
        });
      }

      if (target.scan >= PROBE_ANALYSIS_MAX_SCAN) {
        destroyAsteroid(target, state);

        if (
          !PROBE_KNOWLEDGE_NOT_GIVER_ASTEROIDS.has(target.type) &&
          (target.type !== AsteroidType.MAGNETIC || !chance(MAGNETIC_ASTEROID_SIGNAL_INTERFERENCE_CHANCE))
        ) {
          probe.owner.asteroidKnowledge++;
        }

        chainProbe(probe, state, target.r);
      }
      break;
    }

    case 'lost': {
      probe.lostTime += deltaTime;
      if (probe.lostTime >= entityGlobalConstants.scienceProbe.lostFadeTime) {
        probe.active = false;
      }
      break;
    }
  }
}

function attachProbe(probe: ScienceProbe, asteroid: Asteroid, state: GameState): void {
  if (!canAsteroidBeTargeted(probe, asteroid, state.entities)) {
    chainProbe(probe, state, asteroid.r);
    return;
  }

  probe.phase = 'analyzing';
  probe.target = asteroid;
  probe.analysisTime =
    entityGlobalConstants.scienceProbe.minAnalysisTime +
    clamp01(
      (asteroid.r - entityGlobalConstants.scienceProbe.minAnalysisTimeAsteroidSize) /
        (entityGlobalConstants.scienceProbe.maxAnalysisTimeAsteroidSize -
          entityGlobalConstants.scienceProbe.minAnalysisTimeAsteroidSize)
    ) *
      (entityGlobalConstants.scienceProbe.maxAnalysisTime - entityGlobalConstants.scienceProbe.minAnalysisTime);
  probe.attach = toAsteroidSpace(asteroid, [probe.x, probe.y]);
}

function chainProbe(probe: ScienceProbe, state: GameState, previousTargetR = 0): void {
  const bests: Array<Asteroid | null> = [null, null];
  const bestDistances = [Infinity, Infinity];

  for (const asteroid of state.asteroids) {
    if (!canAsteroidBeTargeted(probe, asteroid, state.entities)) {
      continue;
    }

    const distance = getDistanceToAsteroid(asteroid, probe.x, probe.y);
    const isWithinRange = distance <= entityGlobalConstants.scienceProbe.chainRange + previousTargetR;
    if (asteroid.y < probe.y && isWithinRange && distance < bestDistances[0]) {
      bests[0] = asteroid;
      bestDistances[0] = distance;
    }
    if (asteroid.y >= probe.y && isWithinRange && distance < bestDistances[1]) {
      bests[1] = asteroid;
      bestDistances[1] = distance;
    }
  }

  if (bests[0]) {
    probe.phase = 'transfer';
    probe.target = bests[0];
  } else if (bests[1]) {
    probe.phase = 'transfer';
    probe.target = bests[1];
  } else {
    probe.phase = 'lost';
    delete probe.target;
    probe.lostTime = 0;
  }
}

function fromAsteroidSpace(asteroid: Asteroid, [ux, uy]: Point): Point {
  const cos = Math.cos(asteroid.hitbox.angle);
  const sin = Math.sin(asteroid.hitbox.angle);
  return [asteroid.x + (ux * cos - uy * sin) * asteroid.r, asteroid.y + (ux * sin + uy * cos) * asteroid.r];
}

/** A point on an asteroid, as unit-space coordinates that stay valid as it moves and turns. */
function toAsteroidSpace(asteroid: Asteroid, [x, y]: Point): Point {
  const dx = x - asteroid.x;
  const dy = y - asteroid.y;
  const cos = Math.cos(asteroid.hitbox.angle);
  const sin = Math.sin(asteroid.hitbox.angle);

  return [(dx * cos + dy * sin) / asteroid.r, (-dx * sin + dy * cos) / asteroid.r];
}

function canAsteroidBeTargeted(probe: ScienceProbe, asteroid: Asteroid, entities: Entity[]): boolean {
  return (
    asteroid.active &&
    asteroid.scan < PROBE_ANALYSIS_MAX_SCAN &&
    !entities.some(e => e.active && e.type === EntityType.SCIENCE_PROBE && e !== probe && e.target === asteroid)
  );
}

function scanAsteroid(probe: ScienceProbe, asteroid: Asteroid, deltaTime: number): void {
  asteroid.scan = Math.min(PROBE_ANALYSIS_MAX_SCAN, asteroid.scan + deltaTime / probe.analysisTime);
}
