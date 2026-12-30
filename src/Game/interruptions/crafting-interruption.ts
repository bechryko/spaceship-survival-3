import { type CraftingInterruption, endInterruption, type GameState } from 'spaceship-survival-3/Game/core';
import { setSpecialAbility, type Spaceship } from 'spaceship-survival-3/Game/spaceships';
import {
  SPECIAL_ABILITY_CATALOG,
  SPECIAL_ABILITY_GRID_COLUMNS,
  type SpecialAbilityDefinition
} from 'spaceship-survival-3/Menu/SpecialAbilitySelect/special-ability-catalog';

export interface CraftingOption {
  definition: SpecialAbilityDefinition;
  isCurrent: boolean;
  isAvailable: boolean;
}

export function getCraftingOptions(state: GameState, player: Spaceship): CraftingOption[] {
  return SPECIAL_ABILITY_CATALOG.map(definition => ({
    definition,
    isCurrent: definition.id === player.abilities.special,
    isAvailable: !(definition.conditions?.isMultiplayerOnly && state.players.length === 1)
  }));
}

export function isCraftable(option: CraftingOption): boolean {
  return option.isAvailable && !option.isCurrent;
}

export function getCraftingCursor(crafting: CraftingInterruption, options: CraftingOption[]): number {
  if (crafting.cursor !== null) {
    return crafting.cursor;
  }

  const current = options.findIndex(option => option.isCurrent);
  return Math.max(current, 0);
}

export function handleCraftingKeyDown(event: KeyboardEvent, state: GameState, crafting: CraftingInterruption): void {
  if (event.repeat) {
    return;
  }

  const { player } = crafting;
  const options = getCraftingOptions(state, player);
  const cursor = getCraftingCursor(crafting, options);

  if (event.code === player.abilities.q.key) {
    cancelCrafting(state, player);
  } else if (event.code === player.abilities.e.key) {
    selectCraftedSpecialAbility(state, player, options[cursor]);
  } else if (event.code === player.controls.leftKeyCode) {
    crafting.cursor = moveCursor(cursor, options.length, -1, 0);
  } else if (event.code === player.controls.rightKeyCode) {
    crafting.cursor = moveCursor(cursor, options.length, 1, 0);
  } else if (event.code === player.controls.upKeyCode) {
    crafting.cursor = moveCursor(cursor, options.length, 0, -1);
  } else if (event.code === player.controls.downKeyCode) {
    crafting.cursor = moveCursor(cursor, options.length, 0, 1);
  }
}

function moveCursor(cursor: number, optionCount: number, columnStep: number, rowStep: number): number {
  const column = cursor % SPECIAL_ABILITY_GRID_COLUMNS;
  const row = Math.floor(cursor / SPECIAL_ABILITY_GRID_COLUMNS);
  const rowCount = Math.ceil(optionCount / SPECIAL_ABILITY_GRID_COLUMNS);

  const newColumn = column + columnStep;
  const newRow = row + rowStep;
  if (newColumn < 0 || newColumn >= SPECIAL_ABILITY_GRID_COLUMNS || newRow < 0 || newRow >= rowCount) {
    return cursor;
  }

  return Math.min(newRow * SPECIAL_ABILITY_GRID_COLUMNS + newColumn, optionCount - 1);
}

function selectCraftedSpecialAbility(state: GameState, player: Spaceship, option: CraftingOption): void {
  if (!isCraftable(option)) {
    return;
  }

  setSpecialAbility(player, option.definition.id);
  endInterruption(state);
}

function cancelCrafting(state: GameState, player: Spaceship): void {
  player.abilities.e.cooldownTimer = 0;
  state.statistics.abilitiesUsed--;

  endInterruption(state);
}
