import { Asteroid, AsteroidBlueprint } from '../asteroids';
import { Star } from '../background';
import { Entity } from '../entities';
import { GameMode } from '../game-config';
import { GlobalEffectsState } from '../global-effects';
import { Spaceship } from '../spaceships';

export interface GameState {
  status: GameStatus;
  mode: GameMode;
  highscore: number;
  speed: number;
  statistics: GameStatistics;
  asteroidBlueprints: {
    level1: AsteroidBlueprint;
    level2: AsteroidBlueprint;
    level3?: AsteroidBlueprint;
  };
  asteroidSpawnChances: AsteroidSpawnChance[];
  asteroidWaveLevels: AsteroidWaveLevel[];
  asteroids: Asteroid[];
  spawnTimer: AsteroidSpawnTimer;
  players: Spaceship[];
  entities: Entity[];
  globalEffects: GlobalEffectsState;
  visual: {
    backgroundColor: string;
    drawFeatureAfterStars: boolean;
    backgroundFeatureImage: HTMLCanvasElement;
    stars: Star[];
  };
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

export interface GameStatistics {
  time: number;
  bonusScore: {
    asteroidsDestroyed: number;
    cargo: number;
  };
  asteroidsSpawned: number;
  asteroidsDestroyed: number;
  abilitiesUsed: number;
  giftsCollected: number;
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

export interface AsteroidSpawnTimer {
  spawnTime: number;
  timer: number;
  asteroidWaveSpawn: number;
}
