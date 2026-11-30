import { Settings } from 'spaceship-survival-3/context';
import { GameConfig } from '../config';
// full import to prevent ts error
import { createSnowfall, Snowfall } from '../events/christmas/snowflakes';

export interface GlobalEffectsState {
  difficultyMilestone: DifficultyMilestoneState;
  snowfall?: Snowfall;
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
  const state: GlobalEffectsState = {
    difficultyMilestone: {
      messages: config.difficultyMilestoneMessages,
      lastReached: 0,
      next: NaN,
      duration: settings.difficultyMilestoneNoticeDuration,
      queue: [],
      current: null
    }
  };

  if (config.additionalConfig?.snowfall) {
    state.snowfall = createSnowfall();
  }

  return state;
}
