import { Settings } from 'spaceship-survival-3/context';
import { loadHighscores } from 'spaceship-survival-3/localstorage';
import { createStars, initBackgroundFeatures, Star } from '../background';
import { GameBackgroundConfig, GameConfig } from '../game-config';
import { createGlobalEffectsState } from '../global-effects';
import { AbilityClass, createSpaceships, SpecialAbilityId } from '../spaceships';
import { between, choose, chooseMultiple, darken, initCanvas } from '../utils';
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
  const { level1, level2, level3 } = gameConfig.asteroidBlueprints;
  const cooldownMultiplier = gameConfig.additionalConfig?.cooldownMultiplier ?? 1;

  return {
    status,
    interruption: null,
    mode: gameConfig.gameMode,
    speed: 1,
    statistics: {
      time: 0,
      bonusScore: {
        asteroidsDestroyed: 0,
        cargo: 0
      },
      asteroidsSpawned: 0,
      asteroidsDestroyed: 0,
      abilitiesUsed: 0,
      giftsCollected: 0
    },
    asteroids: [],
    asteroidSpawning: {
      timer: {
        spawnTime: 0,
        elapsed: 0,
        waveSpawn: -1
      },
      interval: gameConfig.asteroidSpawnInterval,
      blueprints: {
        level1: chooseMultiple(level1.blueprintOptions, level1.chooseAmount ?? 1),
        level2: chooseMultiple(level2.blueprintOptions, level2.chooseAmount ?? 1),
        level3: level3 ? chooseMultiple(level3.blueprintOptions, level3.chooseAmount ?? 1) : undefined
      },
      sizeIncreaseStartMap: {
        1: level1.sizeIncreaseStarts,
        2: level2.sizeIncreaseStarts,
        3: level3?.sizeIncreaseStarts
      },
      spawnChances: gameConfig.asteroidSpawnChances,
      waveLevels: gameConfig.asteroidWaveLevels
    },
    highscore: playerLoadoutConfig.players === 1 ? highscores.single : highscores.multi,
    players: createSpaceships(playerLoadoutConfig, settings, cooldownMultiplier),
    entities: [],
    visualEffects: [],
    globalEffects: createGlobalEffectsState(gameConfig, playerLoadoutConfig, settings),
    visual: initVisuals(gameConfig.background, settings, stars),
    cooldownMultiplier,
    debug: {
      hudVisible: settings.debugMode,
      keysVisible: false,
      asteroidDebug: false
    }
  };
}

function initVisuals(config: GameBackgroundConfig, settings: Settings, stars: Star[]): GameState['visual'] {
  const canvas = document.createElement('canvas');
  initCanvas(canvas, settings);
  const drawBeforeStars = initBackgroundFeatures(canvas, config.feature, stars);

  return {
    backgroundColor: getRandomBackgroundColor(config),
    drawFeatureAfterStars: !drawBeforeStars,
    backgroundFeatureImage: canvas,
    stars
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

export interface FpsCounter {
  fps: number;
  frames: number;
  elapsed: number;
}

export function createFpsCounter(): FpsCounter {
  return { fps: 0, frames: 0, elapsed: 0 };
}
