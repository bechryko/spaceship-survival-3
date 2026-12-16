import { AsteroidType, destroyAsteroid, getAsteroidPolygon } from 'spaceship-survival-3/Game/asteroids';
import type { GameState } from 'spaceship-survival-3/Game/core';
import type { Point } from 'spaceship-survival-3/Game/models';
import type { Spaceship } from 'spaceship-survival-3/Game/spaceships';
import { polygonsCollide } from 'spaceship-survival-3/Game/utils';
import { entityGlobalConstants } from '../entity-global-constants';
import { EntityType } from '../entity-type';
import type { CelluloseShield } from './cellulose-shield-entity';
import { getArcBand, getHalfAngle } from './cellulose-shield-utils';

const CELLULOSE_SHIELD_FIRST_GAP = 40;
const CELLULOSE_SHIELD_LAYER_SPACING = 14;
const CELLULOSE_SHIELD_SETTLE_SPEED = 9;
const CELLULOSE_SHIED_LOCK_IN_RANGE = 3;
const CELLULOSE_SHIELD_EXPLOSION_MULTIPLIER = 1;
const CELLULOSE_SHIELD_BROAD_PHASE_MARGIN = entityGlobalConstants.celluloseShield.thickness + 10;

export function tickCelluloseShield(layer: CelluloseShield, state: GameState, deltaTime: number): void {
  layer.age += deltaTime;

  if (layer.burstFor !== undefined) {
    layer.burstFor += deltaTime;

    if (layer.burstFor >= entityGlobalConstants.celluloseShield.burstTime) {
      layer.active = false;
    }
    return;
  } else if (layer.hitFor !== undefined) {
    layer.hitFor += deltaTime;

    if (layer.hitFor >= entityGlobalConstants.celluloseShield.hitDelay) {
      layer.burstFor = 0;
    }
  }

  // Its place in the stack: the layers of the ship are in the order they were grown, the oldest nearest to the ship
  const index = getLayers(state, layer.owner).indexOf(layer);
  layer.distance += (getStackDistance(index) - layer.distance) * Math.min(1, CELLULOSE_SHIELD_SETTLE_SPEED * deltaTime);
  if (!layer.isLockedIn) {
    layer.x += (layer.owner.x - layer.x) * Math.min(1, CELLULOSE_SHIELD_SETTLE_SPEED * deltaTime);

    if (Math.abs(layer.x - layer.owner.x) <= CELLULOSE_SHIED_LOCK_IN_RANGE) {
      layer.isLockedIn = true;
    }
  } else {
    layer.x = layer.owner.x;
  }

  const outline = getCelluloseShieldPolygon(layer);

  for (const asteroid of state.asteroids.slice()) {
    if (!asteroid.active) {
      continue;
    }

    if (
      Math.hypot(asteroid.x - layer.owner.x, asteroid.y - layer.owner.y) >
      layer.distance + asteroid.r + CELLULOSE_SHIELD_BROAD_PHASE_MARGIN
    ) {
      continue;
    }

    const asteroidOutline = getAsteroidPolygon(asteroid);
    if (!polygonsCollide(asteroidOutline, outline)) {
      continue;
    }

    if (asteroid.type === AsteroidType.IRON) {
      layer.burstFor = 0;
      return;
    }

    // An asteroid that touches several layers hits the outermost one, and that is the one that goes
    if (
      !isOutermostTouched(layer, state, other => polygonsCollide(asteroidOutline, getCelluloseShieldPolygon(other)))
    ) {
      continue;
    }

    destroyAsteroid(asteroid, state, CELLULOSE_SHIELD_EXPLOSION_MULTIPLIER);
    layer.hitFor = 0;
  }
}

function getLayers(state: GameState, owner: Spaceship): CelluloseShield[] {
  return state.entities.filter(
    (entity): entity is CelluloseShield =>
      entity.active &&
      entity.type === EntityType.CELLULOSE_SHIELD &&
      entity.owner === owner &&
      entity.burstFor === undefined
  );
}

function getStackDistance(index: number): number {
  return CELLULOSE_SHIELD_FIRST_GAP + index * CELLULOSE_SHIELD_LAYER_SPACING;
}

function getCelluloseShieldPolygon(layer: CelluloseShield): Point[] {
  return getArcBand(layer.x, layer.owner.y, layer.distance, getHalfAngle(layer), -1, 1);
}

function isOutermostTouched(
  layer: CelluloseShield,
  state: GameState,
  touches: (other: CelluloseShield) => boolean
): boolean {
  return !getLayers(state, layer.owner).some(
    other => other !== layer && other.distance > layer.distance && touches(other)
  );
}
