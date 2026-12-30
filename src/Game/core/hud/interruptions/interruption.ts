import type { Spaceship } from 'spaceship-survival-3/Game/spaceships';

export enum InterruptionType {
  CRAFTING = 'crafting'
}

export type Interruption = CraftingInterruption;

export interface CraftingInterruption {
  type: InterruptionType.CRAFTING;
  player: Spaceship;
  cursor: number | null;
}
