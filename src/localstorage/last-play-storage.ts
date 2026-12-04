import { createLocalstorageKey } from './localstorage-key';

const LAST_PLAY_TIME_STORAGE_KEY = createLocalstorageKey('last-played');

export function loadLastPlayTime(): number | null {
  const loaded = localStorage.getItem(LAST_PLAY_TIME_STORAGE_KEY);
  return loaded ? Number(loaded) : null;
}

export function saveLastPlayTime(): void {
  localStorage.setItem(LAST_PLAY_TIME_STORAGE_KEY, String(Date.now()));
}
