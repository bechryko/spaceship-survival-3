import { GAME_HEIGHT, GAME_WIDTH } from '../game-size';
import type { Circle, HSLColor, Range } from '../models';
import { Spaceship, SpaceshipAbilityIndex } from '../spaceships';
import { between } from './random';

export function forEachAbility(callback: (ability: SpaceshipAbilityIndex) => void, includeSpecial = false): void {
  const abilities = ['q', 'w', 'e'];
  if (includeSpecial) {
    abilities.push('r');
  }

  for (const ability of abilities) {
    callback(ability as SpaceshipAbilityIndex);
  }
}

export function collectPlayerControls(players: Spaceship[]): string[] {
  const controls: string[] = [];

  players.forEach(player => {
    controls.push(player.controls.leftKeyCode, player.controls.rightKeyCode);

    forEachAbility(a => {
      controls.push(player.abilities[a].key);
    });
  });

  return controls;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function clamp01(value: number): number {
  return clamp(value, 0, 1);
}

export function easeOut(t: number): number {
  return 1 - (1 - t) ** 3;
}

/** Rises past 1 and settles back: a "pop" when something appears. 0 at t = 0, 1 at t = 1. */
export function easeOutBack(t: number): number {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * (t - 1) ** 3 + c1 * (t - 1) ** 2;
}

export function easeOutCubic(t: number): number {
  return 1 - (1 - t) ** 3;
}

export function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
}

/** 0 below edge0, 1 above edge1, a smooth curve between. Works with the edges swapped, too. */
export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export function getNumberOrRangeValue(value: number | Range, isInteger = true): number {
  return typeof value === 'number' ? value : between(value.min, value.max, { floor: isInteger });
}

export function isAboveScreen(object: { y: number; r: number }): boolean {
  return object.y + object.r <= 0;
}

export function isOffScreen(object: Circle): boolean {
  return (
    isAboveScreen(object) ||
    object.y - object.r >= GAME_HEIGHT ||
    object.x + object.r <= 0 ||
    object.x - object.r >= GAME_WIDTH
  );
}

export function hslString(color: HSLColor<number>, alpha = 1): string {
  if (alpha >= 1) {
    return `hsl(${color.hue} ${color.saturation}% ${color.lightness}%)`;
  }
  return `hsl(${color.hue} ${color.saturation}% ${color.lightness}% / ${alpha})`;
}

export function countIf<T>(array: T[], callback: (element: T) => boolean): number {
  let count = 0;

  for (const element of array) {
    count += Number(callback(element));
  }

  return count;
}

export function clearObject<T extends object>(obj: T): void {
  for (const variableKey in obj) {
    delete obj[variableKey];
  }
}

export function getRadiusFromArea(area: number): number {
  return Math.sqrt(Math.max(0, area) / Math.PI);
}
