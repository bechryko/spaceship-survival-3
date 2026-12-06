import { Settings } from 'spaceship-survival-3/context';
import { loadHighscores } from 'spaceship-survival-3/localstorage';
import { createStars, initBackgroundFeatures, Star } from '../background';
import { GameBackgroundConfig, GameBackgroundFeatureConfig, GameConfig } from '../game-config';
import { createGlobalEffectsState } from '../global-effects';
import { AbilityClass, createSpaceships, SpecialAbilityId } from '../spaceships';
import { between, choose, darken, initCanvas } from '../utils';
import { GameState, GameStatus } from './game-state';

export type PlayerLoadoutConfig =
  | {
      players: number;
      isQuickPlay: true;
    }
  | {
      players: number;
      isQuickPlay: false;
      abilityClasses: AbilityClass[];
      specialAbilityIds: Array<SpecialAbilityId | null>;
    };

export function createGameState(
  gameConfig: GameConfig,
  playerLoadoutConfig: PlayerLoadoutConfig,
  settings: Settings,
  status = GameStatus.PLAYING
): GameState {
  const stars = createStars(gameConfig.background.stars);
  const highscores = loadHighscores(gameConfig.gameMode);

  return {
    status,
    mode: gameConfig.gameMode,
    speed: 1,
    statistics: {
      time: 0,
      bonusScore: 0,
      asteroidsSpawned: 0,
      asteroidsDestroyed: 0,
      abilitiesUsed: 0,
      giftsCollected: 0
    },
    asteroidBlueprints: {
      level1: choose(gameConfig.level1AsteroidBlueprints),
      level2: choose(gameConfig.level2AsteroidBlueprints),
      level3: choose(gameConfig.level3AsteroidBlueprints)
    },
    asteroidSpawnChances: gameConfig.asteroidSpawnChances,
    asteroidWaveLevels: gameConfig.asteroidWaveLevels,
    highscore: playerLoadoutConfig.players === 1 ? highscores.single : highscores.multi,
    players: createSpaceships(playerLoadoutConfig, settings),
    asteroids: [],
    entities: [],
    globalEffects: createGlobalEffectsState(gameConfig, playerLoadoutConfig, settings),
    visual: {
      backgroundColor: getRandomBackgroundColor(gameConfig.background),
      backgroundFeatureImage: createUtilityCanvas(gameConfig.background.feature, settings, stars),
      stars
    },
    spawnTimer: {
      spawnTime: 0,
      timer: 0,
      asteroidWaveSpawn: -1
    },
    debug: {
      hudVisible: settings.debugMode,
      keysVisible: false,
      asteroidDebug: false
    }
  };
}

function getRandomBackgroundColor(config: GameBackgroundConfig): string {
  const baseColor = choose(config.baseColors);
  if (!config.maxBaseColorDarkenRate) {
    return baseColor;
  }

  const darkenRate = between(0, config.maxBaseColorDarkenRate, { floor: false });
  const color = darken(baseColor, darkenRate);
  return color;
}

function createUtilityCanvas(
  config: GameBackgroundFeatureConfig | undefined,
  settings: Settings,
  stars: Star[]
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');

  initCanvas(canvas, settings);
  initBackgroundFeatures(canvas, config, stars);

  return canvas;
}

export interface FpsCounter {
  fps: number;
  frames: number;
  elapsed: number;
}

export function createFpsCounter(): FpsCounter {
  return { fps: 0, frames: 0, elapsed: 0 };
}
