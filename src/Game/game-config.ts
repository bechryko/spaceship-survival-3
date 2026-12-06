import {
  activeAsteroidBlueprint,
  AsteroidBlueprint,
  iceAsteroidBlueprint,
  ironAsteroidBlueprint,
  magneticAsteroidBlueprint,
  opalAsteroidBlueprint,
  platinumAsteroidBlueprint,
  regularAsteroidBlueprint,
  regularChristmasAsteroidBlueprint,
  snowballChristmasAsteroidBlueprint,
  stargrazingAsteroidBlueprint
} from './asteroids';
import { AsteroidSpawnChance, AsteroidWaveLevel } from './core';

export enum GameMode {
  NORMAL = 'normal',
  COSMIC_GIFTS = 'cosmic-gifts'
}

export interface GameConfig {
  gameMode: GameMode;
  loadoutSelection?: {
    skipSpecialAbility?: boolean;
  };
  background: GameBackgroundConfig;
  level1AsteroidBlueprints: AsteroidBlueprint[];
  level2AsteroidBlueprints: AsteroidBlueprint[];
  level3AsteroidBlueprints: AsteroidBlueprint[];
  asteroidSpawnChances: AsteroidSpawnChance[];
  asteroidWaveLevels: AsteroidWaveLevel[];
  difficultyMilestoneMessages: Record<number, string>;
  additionalConfig?: {
    snowfall?: boolean;
    christmasGiftFall?: boolean;
  };
}

export interface GameBackgroundConfig {
  baseColors: string[];
  maxBaseColorDarkenRate?: number;
  stars: GameBackgroundStarsConfig;
  feature?: GameBackgroundFeatureConfig;
}

export interface GameBackgroundStarsConfig {
  count: number;
  tints: string[];
}

export interface GameBackgroundFeatureConfig {
  nebulaChance?: number;
  galaxyChance?: number;
  twinGalaxiesChance?: number;
  supernovaChance?: number;
  pulsarChance?: number;
  cosmicDustChance?: number;
  cosmicDustMinAmount?: number;
  cosmicDustMaxAmount?: number;
}

export const normalGameConfig: GameConfig = {
  gameMode: GameMode.NORMAL,
  background: {
    baseColors: ['#0C1230', '#1d1a37', '#1B2042', '#131934', '#171038', '#071a2a', '#19152B'],
    maxBaseColorDarkenRate: 0.5,
    stars: {
      count: 180,
      tints: ['#ffffff', '#cfe3ff', '#fff1c9', '#ffecf6']
    },
    feature: {
      nebulaChance: 0.35,
      galaxyChance: 0.15,
      twinGalaxiesChance: 0.075,
      supernovaChance: 0.025,
      pulsarChance: 0.01,
      cosmicDustChance: 1,
      cosmicDustMinAmount: 2,
      cosmicDustMaxAmount: 4
    }
  },
  level1AsteroidBlueprints: [regularAsteroidBlueprint],
  level2AsteroidBlueprints: [
    iceAsteroidBlueprint,
    ironAsteroidBlueprint,
    stargrazingAsteroidBlueprint,
    activeAsteroidBlueprint,
    magneticAsteroidBlueprint,
    opalAsteroidBlueprint,
    platinumAsteroidBlueprint
  ],
  level3AsteroidBlueprints: [],
  asteroidSpawnChances: [
    {
      threshold: 25,
      level2Chance: 0.15,
      level3Chance: 0
    },
    {
      threshold: 75,
      level2Chance: 0.25,
      level3Chance: 0
    }
  ],
  asteroidWaveLevels: [
    {
      threshold: 125,
      minSpawnTimer: 4,
      maxSpawnTimer: 8,
      biggerWaveChances: {}
    },
    {
      threshold: 200,
      minSpawnTimer: 4,
      maxSpawnTimer: 6,
      biggerWaveChances: {
        3: 0.33
      }
    }
  ],
  difficultyMilestoneMessages: {
    25: 'Level 2 asteroids incoming!',
    50: 'Asteroid activity is increasing!',
    75: 'More Level 2 asteroids approaching!',
    100: 'Space is quiet... for now.',
    125: 'Larger asteroid waves incoming!',
    175: 'Bigger rocks detected!',
    200: 'Even larger waves approaching!'
  }
};

export const asteroidDiscoveryGameConfig: GameConfig = {
  ...normalGameConfig,
  level2AsteroidBlueprints: [
    stargrazingAsteroidBlueprint,
    activeAsteroidBlueprint,
    magneticAsteroidBlueprint,
    opalAsteroidBlueprint,
    platinumAsteroidBlueprint
  ]
};

export const cosmicGiftsChristmasGameConfig: GameConfig = {
  gameMode: GameMode.COSMIC_GIFTS,
  loadoutSelection: {
    skipSpecialAbility: true
  },
  background: {
    baseColors: ['#112b46', '#4c4497', '#2e334d'],
    maxBaseColorDarkenRate: 0.25,
    stars: {
      count: 180,
      tints: ['#ffffff', '#cfe3ff', '#a8ccfd']
    },
    feature: {
      nebulaChance: 0.35,
      galaxyChance: 0.15,
      twinGalaxiesChance: 0.075,
      supernovaChance: 0.025,
      pulsarChance: 0.01,
      cosmicDustChance: 1,
      cosmicDustMinAmount: 2,
      cosmicDustMaxAmount: 4
    }
  },
  level1AsteroidBlueprints: [regularChristmasAsteroidBlueprint],
  level2AsteroidBlueprints: [iceAsteroidBlueprint],
  level3AsteroidBlueprints: [snowballChristmasAsteroidBlueprint],
  asteroidSpawnChances: [
    {
      threshold: 24,
      level2Chance: 0.4,
      level3Chance: 0.15
    },
    {
      threshold: 175,
      level2Chance: 0.7,
      level3Chance: 0.25
    }
  ],
  asteroidWaveLevels: [],
  difficultyMilestoneMessages: {
    24: 'Merry Christmas!',
    50: 'Asteroid activity is increasing!',
    125: 'Larger asteroid waves incoming!',
    175: "It's getting colder out here...",
    200: 'Even larger waves approaching!'
  },
  additionalConfig: {
    snowfall: true,
    christmasGiftFall: true
  }
};
