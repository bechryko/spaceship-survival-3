import type { GameState } from '../core';
import { clearObject } from '../utils';
import { VisualEffect } from './visual-effect';

export function createVisualEffect<VE extends VisualEffect>(
  visualEffect: Omit<VE, 'active' | 'age'>,
  state: GameState
): void {
  const inactiveVisualEffect = state.visualEffects.find(ve => ve.type === visualEffect.type && !ve.active);

  if (inactiveVisualEffect) {
    clearObject(inactiveVisualEffect);

    Object.assign(inactiveVisualEffect, visualEffect);
    inactiveVisualEffect.active = true;
    inactiveVisualEffect.age = 0;
  } else {
    state.visualEffects.push({
      ...visualEffect,
      active: true,
      age: 0
    } as VE);
  }
}
