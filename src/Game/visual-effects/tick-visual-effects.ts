import { GameState } from '../core';

export function tickVisualEffects(state: GameState, deltaTime: number): void {
  state.visualEffects.forEach(effect => {
    effect.age += deltaTime;

    if (effect.age >= effect.duration) {
      effect.active = false;
    }
    if ('owner' in effect && !effect.owner.alive) {
      effect.active = false;
    }
  });
}
