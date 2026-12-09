import type { Settings } from 'spaceship-survival-3/context';
import type { PlayerLoadoutConfig } from '../core';
import type { GameConfig } from '../game-config';
import { GAME_HEIGHT, GAME_WIDTH } from '../game-size';
import { getAvailableSpecialAbilities } from '../spaceships';
import { between, randomAngle } from '../utils';
import { GlobalEffectsState, Snowfall, Snowflake } from './global-effects';
import { globalEffectsGlobalConstants } from './global-effects-global-constants';

const FIRST_CHRISTMAS_GIFT_DELAY = 25;

export function createGlobalEffectsState(
  config: GameConfig,
  playerLoadoutConfig: PlayerLoadoutConfig,
  settings: Settings
): GlobalEffectsState {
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
  if (config.additionalConfig?.christmasGiftFall) {
    state.christmasGiftFall = {
      nextGiftIn: FIRST_CHRISTMAS_GIFT_DELAY,
      availableGifts: getAvailableSpecialAbilities(playerLoadoutConfig, conditions => conditions.cosmicGiftsMode)
    };
  }

  return state;
}

const SNOWFLAKE_COUNT = 110;
const SNOWFLAKE_DOT_CHANCE = 0.6;
const SNOWFLAKE_CRYSTAL_CHANCE = 0.32;
// what is left over, 8%, is bokeh

const SNOWFALL_MAX_WIND = 8;

function createSnowfall(count: number = SNOWFLAKE_COUNT): Snowfall {
  const flakes: Snowflake[] = [];

  for (let i = 0; i < count; i++) {
    const flake = {} as Snowflake;
    resetSnowflake(flake, between(-globalEffectsGlobalConstants.snowfall.margin, GAME_HEIGHT));
    flakes.push(flake);
  }

  return { flakes, wind: between(-SNOWFALL_MAX_WIND, SNOWFALL_MAX_WIND, { floor: false }) };
}

export function resetSnowflake(flake: Snowflake, y: number): void {
  const chance = Math.random();

  flake.x = between(
    -globalEffectsGlobalConstants.snowfall.margin,
    GAME_WIDTH + globalEffectsGlobalConstants.snowfall.margin
  );
  flake.y = y;
  flake.rotation = randomAngle();

  if (chance < SNOWFLAKE_DOT_CHANCE) {
    flake.kind = 'dot';
    flake.layer = 'back';
    flake.radius = between(0.8, 1.8, { floor: false });
    flake.speed = between(22, 42, { floor: false });
    flake.windFactor = 1;
    flake.spin = 0;
    flake.opacity = between(0.35, 0.8, { floor: false });
  } else if (chance < SNOWFLAKE_DOT_CHANCE + SNOWFLAKE_CRYSTAL_CHANCE) {
    flake.kind = 'crystal';
    flake.layer = 'back';
    flake.radius = between(3, 6.5, { floor: false });
    flake.speed = between(28, 52, { floor: false });
    flake.windFactor = 0.8;
    flake.spin = between(-1.2, 1.2, { floor: false });
    flake.opacity = between(0.5, 0.9, { floor: false });
  } else {
    flake.kind = 'bokeh';
    flake.layer = 'front';
    flake.radius = between(8, 16, { floor: false });
    flake.speed = between(55, 90, { floor: false });
    flake.windFactor = 1.4;
    flake.spin = 0;
    flake.opacity = between(0.08, 0.2, { floor: false });
  }
}
