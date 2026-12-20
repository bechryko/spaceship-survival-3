import { Asteroid, AsteroidBlueprint } from '../asteroids';
import { Star } from '../background';
import { Entity } from '../entities';
import { GameMode } from '../game-config';
import { GlobalEffectsState } from '../global-effects';
import { Spaceship } from '../spaceships';
import { VisualEffect } from '../visual-effects/visual-effect';

export interface GameState {
  status: GameStatus;
  mode: GameMode;
  highscore: number;
  speed: number;
  statistics: {
    time: number;
    bonusScore: {
      asteroidsDestroyed: number;
      cargo: number;
    };
    asteroidsSpawned: number;
    asteroidsDestroyed: number;
    abilitiesUsed: number;
    giftsCollected: number;
  };
  asteroids: Asteroid[];
  asteroidSpawning: {
    timer: {
      spawnTime: number;
      elapsed: number;
      waveSpawn: number;
    };
    interval: AsteroidSpawnInterval;
    blueprints: {
      level1: AsteroidBlueprint[];
      level2: AsteroidBlueprint[];
      level3?: AsteroidBlueprint[];
    };
    sizeIncreaseStartMap: Partial<Record<number, number[]>>;
    spawnChances: AsteroidSpawnChance[];
    waveLevels: AsteroidWaveLevel[];
  };
  players: Spaceship[];
  entities: Entity[];
  visualEffects: VisualEffect[];
  globalEffects: GlobalEffectsState;
  visual: {
    backgroundColor: string;
    drawFeatureAfterStars: boolean;
    backgroundFeatureImage: HTMLCanvasElement;
    stars: Star[];
  };
  cooldownMultiplier: number;
  debug: {
    hudVisible: boolean;
    keysVisible: boolean;
    asteroidDebug: boolean;
  };
}

export enum GameStatus {
  PLAYING = 'playing',
  PAUSED = 'paused',
  OVER = 'over'
}

export interface AsteroidSpawnInterval {
  slow: number;
  fast: number;
  slowThreshold: number;
  fastThreshold: number;
}

export interface AsteroidSpawnChance {
  threshold: number;
  level2Chance: number;
  level3Chance: number;
}

export interface AsteroidWaveLevel {
  threshold: number;
  minSpawnTimer: number;
  maxSpawnTimer: number;
  biggerWaveChances: Record<number, number>;
}
