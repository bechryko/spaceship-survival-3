import { GameState } from '../core';
import { GAME_HEIGHT, GAME_WIDTH } from '../game-size';
import { between } from '../utils';
import { resetSnowflake } from './create-global-effects';
import { DifficultyMilestoneState, Snowfall } from './global-effects';
import { globalEffectsGlobalConstants } from './global-effects-global-constants';

export function tickGlobalEffects(state: GameState, deltaTime: number): void {
  const { globalEffects } = state;

  tickDifficultyMilestones(globalEffects.difficultyMilestone, state.statistics.asteroidsSpawned, deltaTime);
  if (globalEffects.snowfall) {
    tickSnowfall(globalEffects.snowfall, deltaTime);
  }
}

function tickDifficultyMilestones(state: DifficultyMilestoneState, asteroidsSpawned: number, deltaTime: number): void {
  if (state.next === null) {
    return;
  }

  if (isNaN(state.next)) {
    state.next = Number(Object.keys(state.messages)[0]);
  }

  if (state.next <= asteroidsSpawned) {
    state.lastReached = state.next;
    state.queue.push(state.messages[state.next]);

    const nextMilestoneThreshold = Object.keys(state.messages).find(threshold => Number(threshold) > state.lastReached);
    state.next = nextMilestoneThreshold !== undefined ? Number(nextMilestoneThreshold) : null;
  }

  if (state.current) {
    state.current.age += deltaTime;
    if (state.current.age >= state.duration) {
      state.current = null;
    }
  }

  if (!state.current && state.queue.length > 0) {
    state.current = { text: state.queue.shift()!, age: 0 };
  }
}

function tickSnowfall(snowfall: Snowfall, deltaTime: number): void {
  const { margin } = globalEffectsGlobalConstants.snowfall;

  for (const snowflake of snowfall.flakes) {
    snowflake.y += snowflake.speed * deltaTime;
    snowflake.x += snowfall.wind * snowflake.windFactor * deltaTime;
    snowflake.rotation += snowflake.spin * deltaTime;

    if (snowflake.y - snowflake.radius > GAME_HEIGHT + margin) {
      resetSnowflake(snowflake, -snowflake.radius - between(0, margin));
    }

    if (snowflake.x < -margin) {
      snowflake.x += GAME_WIDTH + margin * 2;
    } else if (snowflake.x > GAME_WIDTH + margin) {
      snowflake.x -= GAME_WIDTH + margin * 2;
    }
  }
}
