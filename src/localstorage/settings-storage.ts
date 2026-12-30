import { Settings, defaultSettings } from 'spaceship-survival-3/context';
import { createLocalstorageKey } from './localstorage-key';
import { Schema, validateJSON } from './validator';

const SETTINGS_STORAGE_KEY = createLocalstorageKey('settings');

export function loadSettings(): Settings {
  const loaded = localStorage.getItem(SETTINGS_STORAGE_KEY);

  if (loaded) {
    const completed = JSON.stringify(fillMissingSettings(parseJSON(loaded), defaultSettings));

    if (validateJSON(completed, settingsSchema)) {
      if (completed !== loaded) {
        localStorage.setItem(SETTINGS_STORAGE_KEY, completed);
      }
      return JSON.parse(completed);
    }
  }

  saveSettings(defaultSettings);
  return defaultSettings;
}

function parseJSON(json: string): unknown {
  try {
    return JSON.parse(json);
  } catch {
    return null;
  }
}

function fillMissingSettings(loaded: unknown, defaults: unknown): unknown {
  if (!isPlainObject(loaded) || !isPlainObject(defaults)) {
    return loaded;
  }

  const completed: Record<string, unknown> = { ...loaded };
  for (const key of Object.keys(defaults)) {
    completed[key] = key in loaded ? fillMissingSettings(loaded[key], defaults[key]) : defaults[key];
  }
  return completed;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

export function saveSettings(settings: Settings): void {
  localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
}

// adjust SettingsContext.tsx
const settingsSchema: Schema = {
  resolutionMultiplier: [1, 2, 4],
  difficultyMilestoneNoticeDuration: [0, 2, 3, 4, 5],
  disableBackgroundAnimations: 'boolean',
  showFps: 'boolean',
  debugMode: 'boolean',

  controls: {
    pauseResume: 'string',
    restart: 'string',
    menuBack: 'string',

    player1: {
      moveLeft: 'string',
      moveRight: 'string',
      moveUp: 'string',
      moveDown: 'string',
      ability1: 'string',
      ability2: 'string',
      ability3: 'string',
      specialAbility: 'string'
    },

    player2: {
      moveLeft: 'string',
      moveRight: 'string',
      moveUp: 'string',
      moveDown: 'string',
      ability1: 'string',
      ability2: 'string',
      ability3: 'string',
      specialAbility: 'string'
    },

    debug: {
      toggleHud: 'string',
      toggleKeys: 'string',
      toggleAsteroidDebug: 'string',
      extraExtraSlowGameSpeed: 'string',
      extraSlowGameSpeed: 'string',
      slowGameSpeed: 'string',
      normalGameSpeed: 'string',
      fastGameSpeed: 'string',
      extraFastGameSpeed: 'string'
    }
  }
};
