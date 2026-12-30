import { type GameState, InterruptionType } from 'spaceship-survival-3/Game/core';
import { handleCraftingKeyDown } from './crafting-interruption';

export function handleInterruptionKeyDown(event: KeyboardEvent, state: GameState): void {
  const { interruption } = state;
  if (!interruption) {
    return;
  }

  switch (interruption.type) {
    case InterruptionType.CRAFTING:
      handleCraftingKeyDown(event, state, interruption);
      break;
  }
}
