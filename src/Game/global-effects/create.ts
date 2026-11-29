import { Settings } from 'spaceship-survival-3/context';
import { GameConfig } from '../config';

export interface GlobalEffectsState {
  difficultyMilestone: DifficultyMilestoneState;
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

export function createGlobalEffectsState(config: GameConfig, settings: Settings): GlobalEffectsState {
  return {
    difficultyMilestone: {
      messages: config.difficultyMilestoneMessages,
      lastReached: 0,
      next: NaN,
      duration: settings.difficultyMilestoneNoticeDuration,
      queue: [],
      current: null
    }
  };
}
