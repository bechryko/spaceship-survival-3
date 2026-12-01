import type { GameState } from '../core';
import { clearObject } from '../utils';
import type { Entity } from './entity';

export function spawnEntity<ET extends Entity>(entity: Omit<ET, 'active'>, state: GameState): void {
  const inactiveEntity = state.entities.find(e => e.type === entity.type && !e.active);
  if (inactiveEntity) {
    clearObject(inactiveEntity);
    Object.assign(inactiveEntity, entity);
    inactiveEntity.active = true;
  } else {
    state.entities.push({
      ...entity,
      active: true
    } as ET);
  }
}
