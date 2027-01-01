import { type GameState, GameStatus, InterruptionType } from 'spaceship-survival-3/Game/core';
import { drawOverlaySections } from '../core';
import { CraftingOverlayBuilder } from './crafting-overlay-builder';

export function drawInterruption(ctx: CanvasRenderingContext2D, state: GameState): void {
  const { interruption } = state;
  if (state.status !== GameStatus.INTERRUPTED || !interruption) {
    return;
  }

  switch (interruption.type) {
    case InterruptionType.CRAFTING:
      {
        const builder = new CraftingOverlayBuilder(ctx, state, interruption);
        drawOverlaySections(ctx, builder.buildOverlaySections());
      }
      break;
  }
}
