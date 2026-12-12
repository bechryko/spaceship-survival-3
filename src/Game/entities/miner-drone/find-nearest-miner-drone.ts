import type { GameState } from 'spaceship-survival-3/Game/core';
import { AbilityClass, abilityGlobalConstants, type Spaceship } from 'spaceship-survival-3/Game/spaceships';
import { EntityType } from '../entity-type';
import type { MinerDrone } from './miner-drone-entity';

export function findNearestMinerDrone(spaceship: Spaceship, state: GameState): MinerDrone | null {
  if (!spaceship) {
    return null;
  }

  let nearest: MinerDrone | null = null;
  let nearestDistance: number = abilityGlobalConstants[AbilityClass.MINER].e.range;

  for (const entity of state.entities) {
    if (entity.type !== EntityType.MINER_DRONE || entity.isDrilling) {
      continue;
    }

    const distance = Math.hypot(entity.x - spaceship.x, entity.y - spaceship.y);
    if (distance <= nearestDistance) {
      nearest = entity;
      nearestDistance = distance;
    }
  }

  return nearest;
}
