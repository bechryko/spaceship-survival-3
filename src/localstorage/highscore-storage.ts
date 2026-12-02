import { GameMode } from 'spaceship-survival-3/Game/game-config';
import { createLocalstorageKey } from './localstorage-key';
import { Schema, validateJSON } from './validator';

function getStorageKey(gameMode: GameMode): string {
  return createLocalstorageKey(`highscore_${gameMode}`);
}

export interface Highscores {
  single: number;
  multi: number;
}

const defaultHighscores: Highscores = {
  single: 0,
  multi: 0
};

export function loadHighscores(gameMode: GameMode): Highscores {
  const loaded = localStorage.getItem(getStorageKey(gameMode));

  if (!loaded || !validateJSON(loaded, highscoreSchema)) {
    if (!loaded || validateJSON(loaded, 'number')) {
      saveHighscores(
        {
          single: Number(JSON.parse(loaded ?? '0')),
          multi: 0
        },
        gameMode
      );
      return defaultHighscores;
    }

    saveHighscores(null, gameMode);
    return defaultHighscores;
  }
  return JSON.parse(loaded);
}

export function saveHighscores(highscores: Highscores | null, gameMode: GameMode): void {
  localStorage.setItem(getStorageKey(gameMode), JSON.stringify(highscores ?? defaultHighscores));
}

export function resetAllHighscores(): void {
  Object.values(GameMode).forEach(mode => saveHighscores(null, mode));
}

const highscoreSchema: Schema = {
  single: 'number',
  multi: 'number'
};
