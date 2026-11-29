import { GameState } from '../hud';
import { DifficultyMilestoneState } from './create';

export function tickGlobalEffects(state: GameState, deltaTime: number): void {
  const { globalEffects } = state;

  tickDifficultyMilestones(globalEffects.difficultyMilestone, state.statistics.asteroidsSpawned, deltaTime);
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
