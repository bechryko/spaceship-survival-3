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
import { AsteroidSpawnChance, AsteroidSpawnInterval, AsteroidWaveLevel } from './core';

export enum GameMode {
  NORMAL = 'normal',
  DANGER_BELT = 'danger-belt',

  // Events
  COSMIC_GIFTS = 'cosmic-gifts'
}

export interface GameConfig {
  gameMode: GameMode;
  loadoutSelection?: {
    skipSpecialAbility?: boolean;
  };
  background: GameBackgroundConfig;
  asteroidBlueprints: {
    level1: AsteroidBlueprintConfig;
    level2: AsteroidBlueprintConfig;
    level3?: AsteroidBlueprintConfig;
  };
  asteroidSpawnInterval: AsteroidSpawnInterval;
  asteroidSpawnChances: AsteroidSpawnChance[];
  asteroidWaveLevels: AsteroidWaveLevel[];
  difficultyMilestoneMessages: Record<number, string>;
  additionalConfig?: {
    cooldownMultiplier?: number;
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
  pulsarChance?: number;
  supernovaChance?: number;
  blackHoleChance?: number;
  galaxyChance?: number;
  twinGalaxiesChance?: number;
  systemStarChance?: number;
  nebulaChance?: number;
  cosmicDustChance?: number;
  cosmicDustMinAmount?: number;
  cosmicDustMaxAmount?: number;
}

interface AsteroidBlueprintConfig {
  blueprintOptions: AsteroidBlueprint[];
  sizeIncreaseStarts: number[];
  chooseAmount?: number;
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
      pulsarChance: 0.01,
      supernovaChance: 0.025,
      blackHoleChance: 0.05,
      galaxyChance: 0.1,
      twinGalaxiesChance: 0.09,
      systemStarChance: 0.2,
      nebulaChance: 0.27,
      cosmicDustChance: 0.345, // so the sum is 1
      cosmicDustMinAmount: 2,
      cosmicDustMaxAmount: 4
    }
  },
  asteroidBlueprints: {
    level1: {
      blueprintOptions: [regularAsteroidBlueprint],
      sizeIncreaseStarts: [0, 150]
    },
    level2: {
      blueprintOptions: [
        iceAsteroidBlueprint,
        ironAsteroidBlueprint,
        stargrazingAsteroidBlueprint,
        activeAsteroidBlueprint,
        magneticAsteroidBlueprint,
        opalAsteroidBlueprint,
        platinumAsteroidBlueprint
      ],
      sizeIncreaseStarts: [25, 150]
    }
  },
  asteroidSpawnInterval: {
    slow: 1,
    fast: 0.75,
    slowThreshold: 50,
    fastThreshold: 75
  },
  asteroidSpawnChances: [
    {
      threshold: 25,
      level2Chance: 0.15,
      level3Chance: 0
    },
    {
      threshold: 100,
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
      threshold: 250,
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
    100: 'More Level 2 asteroids approaching!',
    125: 'Asteroid waves incoming!',
    150: 'Bigger rocks detected!',
    200: 'Space is quiet... for now.',
    250: 'Larger waves approaching!'
  }
};

export const asteroidDiscoveryGameConfig: GameConfig = {
  ...normalGameConfig,
  asteroidBlueprints: {
    ...normalGameConfig.asteroidBlueprints,
    level2: {
      blueprintOptions: [
        stargrazingAsteroidBlueprint,
        activeAsteroidBlueprint,
        magneticAsteroidBlueprint,
        opalAsteroidBlueprint,
        platinumAsteroidBlueprint
      ],
      sizeIncreaseStarts: normalGameConfig.asteroidBlueprints.level2.sizeIncreaseStarts
    }
  },
  background: {
    ...normalGameConfig.background,
    baseColors: ['#080d25', '#0f092a', '#05131f', '#0f0c1a'],
    maxBaseColorDarkenRate: 0.2,
    feature: {
      systemStarChance: 0.9,
      blackHoleChance: 0.1
    }
  }
};

export const dangerBeltGameConfig: GameConfig = {
  gameMode: GameMode.DANGER_BELT,
  background: { ...normalGameConfig.background },
  asteroidBlueprints: {
    level1: {
      blueprintOptions: [regularAsteroidBlueprint],
      sizeIncreaseStarts: [0]
    },
    level2: {
      blueprintOptions: [
        iceAsteroidBlueprint,
        ironAsteroidBlueprint,
        stargrazingAsteroidBlueprint,
        activeAsteroidBlueprint,
        magneticAsteroidBlueprint,
        opalAsteroidBlueprint,
        platinumAsteroidBlueprint
      ],
      sizeIncreaseStarts: [0],
      chooseAmount: 7
    }
  },
  asteroidSpawnInterval: {
    slow: 0.8,
    fast: 0.6,
    slowThreshold: 50,
    fastThreshold: 150
  },
  asteroidSpawnChances: [
    {
      threshold: 0,
      level2Chance: 0.5,
      level3Chance: 0
    }
  ],
  asteroidWaveLevels: [
    {
      threshold: 0,
      minSpawnTimer: 6,
      maxSpawnTimer: 10,
      biggerWaveChances: {}
    },
    {
      threshold: 100,
      minSpawnTimer: 5,
      maxSpawnTimer: 8,
      biggerWaveChances: {
        3: 0.33
      }
    },
    {
      threshold: 200,
      minSpawnTimer: 4,
      maxSpawnTimer: 6,
      biggerWaveChances: {
        3: 0.5,
        4: 0.5
      }
    }
  ],
  difficultyMilestoneMessages: {
    50: 'Asteroid activity is increasing!',
    100: 'Larger waves approaching!',
    150: 'Asteroid activity is critical!',
    200: 'Even larger waves approaching!'
  },
  additionalConfig: {
    cooldownMultiplier: 0.5
  }
};

// =====================================================================================
// Events
// =====================================================================================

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
    feature: normalGameConfig.background.feature
  },
  asteroidBlueprints: {
    level1: {
      blueprintOptions: [regularChristmasAsteroidBlueprint],
      sizeIncreaseStarts: [0]
    },
    level2: {
      blueprintOptions: [iceAsteroidBlueprint],
      sizeIncreaseStarts: [24, 175]
    },
    level3: {
      blueprintOptions: [snowballChristmasAsteroidBlueprint],
      sizeIncreaseStarts: [24, 175]
    }
  },
  asteroidSpawnInterval: {
    slow: 1,
    fast: 1,
    slowThreshold: 0,
    fastThreshold: 0
  },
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
    175: "It's getting colder out here..."
  },
  additionalConfig: {
    snowfall: true,
    christmasGiftFall: true
  }
};
