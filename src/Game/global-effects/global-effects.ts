import { SpecialAbilityId } from '../spaceships';

export interface GlobalEffectsState {
  difficultyMilestone: DifficultyMilestoneState;
  snowfall?: Snowfall;
  christmasGiftFall?: ChristmasGiftFallState;
}

export interface DifficultyMilestoneState {
  messages: Record<number, string>;
  lastReached: number;
  /** NaN at the start, null after the last milestone. */
  next: number | null;
  duration: number;
  queue: string[];
  current: { text: string; age: number } | null;
}

export interface Snowfall {
  flakes: Snowflake[];
  wind: number;
}

type SnowflakeKind = 'dot' | 'crystal' | 'bokeh';
export type SnowfallLayer = 'back' | 'front';

export interface Snowflake {
  kind: SnowflakeKind;
  layer: SnowfallLayer;
  x: number;
  y: number;
  radius: number;
  speed: number;
  windFactor: number;
  rotation: number;
  spin: number;
  opacity: number;
}

export interface ChristmasGiftFallState {
  nextGiftIn: number;
  availableGifts: SpecialAbilityId[];
}
