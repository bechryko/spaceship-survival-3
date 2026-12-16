import type { GameState } from 'spaceship-survival-3/Game/core';
import type { Spaceship } from 'spaceship-survival-3/Game/spaceships';
import { EntityType } from '../entity-type';
import type { Overcharge } from './overcharge-entity';

export function getOvercharge(spaceship: Spaceship, state: GameState): Overcharge | undefined {
  return state.entities.find(e => e.active && e.type === EntityType.OVERCHARGE && e.owner === spaceship) as Overcharge;
}
