import { type GameState, GameStatus } from '../../game-state';
import type { Interruption } from './interruption';

export function startInterruption(state: GameState, interruption: Interruption): void {
  state.status = GameStatus.INTERRUPTED;
  state.interruption = interruption;
}

export function endInterruption(state: GameState): void {
  state.status = GameStatus.PLAYING;
  state.interruption = null;
}
