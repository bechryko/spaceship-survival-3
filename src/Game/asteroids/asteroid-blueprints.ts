import { HSLColor, Range } from '../models';
import { between } from '../utils';
import { Asteroid, AsteroidData, AsteroidType } from './asteroid';
import { asteroidGlobalConstants } from './asteroid-global-constants';
import { createSnowballLook } from './create-asteroid';

export interface AsteroidBlueprint {
  type: AsteroidType;
  velocity: number | Range;
  minSize: number;
  maxSize: number;
  sizeIncreases: AsteroidSizeIncrease[];
  vertexCount: number | Range;
  maxReachIn: number;
  minFullRadiusVertices: number;
  color: HSLColor<number | Range>;
  glow?: {
    radiusMultiplier: number | Range;
    color: HSLColor<number | Range> | 'currentcolor';
  };
  craters: {
    count: number | Range;
    size: number | Range;
  };
  verticalCullRadiusMultiplier?: number;
}

interface AsteroidSizeIncrease {
  start: number;
  increase: number;
  max: number;
  type: 'min' | 'max' | 'both';
}

const DEFAULT_ASTEROID_VELOCITY = 140;
const COMMON_SIZE_INCREASE_THRESHOLD = 150;

export const regularAsteroidBlueprint: AsteroidBlueprint = {
  type: AsteroidType.REGULAR,
  velocity: DEFAULT_ASTEROID_VELOCITY,
  minSize: 80,
  maxSize: 145,
  sizeIncreases: [
    {
      start: 0,
      increase: 1.5,
      max: 75,
      type: 'max'
    },
    {
      start: COMMON_SIZE_INCREASE_THRESHOLD,
      increase: 0.25,
      max: 50,
      type: 'both'
    }
  ],
  vertexCount: {
    min: 9,
    max: 13
  },
  maxReachIn: 0.25,
  minFullRadiusVertices: 3,
  color: {
    hue: {
      min: 15,
      max: 40
    },
    saturation: {
      min: 12,
      max: 16
    },
    lightness: {
      min: 34,
      max: 46
    }
  },
  craters: {
    count: {
      min: 5,
      max: 9
    },
    size: {
      min: 0.05,
      max: 0.2
    }
  }
};

export const iceAsteroidBlueprint: AsteroidBlueprint = {
  type: AsteroidType.ICE,
  velocity: DEFAULT_ASTEROID_VELOCITY,
  minSize: 80,
  maxSize: 115,
  sizeIncreases: [
    {
      start: 25,
      increase: 1.75,
      max: 125,
      type: 'max'
    },
    {
      start: COMMON_SIZE_INCREASE_THRESHOLD,
      increase: 0.4,
      max: 100,
      type: 'both'
    }
  ],
  vertexCount: {
    min: 11,
    max: 16
  },
  maxReachIn: 0.65,
  minFullRadiusVertices: 1,
  color: {
    hue: {
      min: 195,
      max: 215
    },
    saturation: {
      min: 45,
      max: 65
    },
    lightness: {
      min: 58,
      max: 72
    }
  },
  craters: {
    count: {
      min: 7,
      max: 11
    },
    size: {
      min: 0.04,
      max: 0.12
    }
  }
};

export const ironAsteroidBlueprint: AsteroidBlueprint = {
  type: AsteroidType.IRON,
  velocity: {
    min: 100,
    max: DEFAULT_ASTEROID_VELOCITY
  },
  minSize: 60,
  maxSize: 95,
  sizeIncreases: [
    {
      start: 25,
      increase: 0.5,
      max: 25,
      type: 'max'
    },
    {
      start: COMMON_SIZE_INCREASE_THRESHOLD,
      increase: 0.25,
      max: 50,
      type: 'max'
    }
  ],
  vertexCount: {
    min: 9,
    max: 13
  },
  maxReachIn: 0.1,
  minFullRadiusVertices: 5,
  color: {
    hue: 0,
    saturation: 0,
    lightness: {
      min: 70,
      max: 90
    }
  },
  craters: {
    count: {
      min: 6,
      max: 10
    },
    size: {
      min: 0.04,
      max: 0.16
    }
  }
};

export const stargrazingAsteroidBlueprint: AsteroidBlueprint = {
  type: AsteroidType.STARGRAZING,
  velocity: asteroidGlobalConstants.stargrazingAsteroid.speed,
  minSize: 35,
  maxSize: 65,
  sizeIncreases: [
    {
      start: 25,
      increase: 0.5,
      max: 30,
      type: 'both'
    },
    {
      start: COMMON_SIZE_INCREASE_THRESHOLD,
      increase: 0.5,
      max: 50,
      type: 'both'
    }
  ],
  vertexCount: {
    min: 7,
    max: 11
  },
  maxReachIn: asteroidGlobalConstants.stargrazingAsteroid.maxReachIn,
  minFullRadiusVertices: 2,
  color: {
    hue: {
      min: 4,
      max: 11
    },
    saturation: {
      min: 50,
      max: 66
    },
    lightness: {
      min: 25,
      max: 30
    }
  },
  glow: {
    radiusMultiplier: 1.3,
    color: {
      hue: {
        min: 16,
        max: 21
      },
      saturation: 90,
      lightness: {
        min: 45,
        max: 55
      }
    }
  },
  craters: {
    count: {
      min: 3,
      max: 6
    },
    size: {
      min: 0.03,
      max: 0.15
    }
  },
  verticalCullRadiusMultiplier: asteroidGlobalConstants.stargrazingAsteroid.tailLength
};

export const activeAsteroidBlueprint: AsteroidBlueprint = {
  type: AsteroidType.ACTIVE,
  velocity: DEFAULT_ASTEROID_VELOCITY,
  minSize: 80,
  maxSize: 135,
  sizeIncreases: [
    {
      start: 25,
      increase: 1,
      max: 50,
      type: 'max'
    },
    {
      start: COMMON_SIZE_INCREASE_THRESHOLD,
      increase: 0.25,
      max: 50,
      type: 'both'
    }
  ],
  vertexCount: {
    min: 8,
    max: 13
  },
  maxReachIn: 0.2,
  minFullRadiusVertices: 3,
  color: {
    hue: {
      min: 78,
      max: 108
    },
    saturation: {
      min: 10,
      max: 18
    },
    lightness: {
      min: 30,
      max: 40
    }
  },
  craters: {
    count: {
      min: 5,
      max: 10
    },
    size: {
      min: 0.05,
      max: 0.2
    }
  }
};

export const magneticAsteroidBlueprint: AsteroidBlueprint = {
  type: AsteroidType.MAGNETIC,
  velocity: DEFAULT_ASTEROID_VELOCITY,
  minSize: 70,
  maxSize: 125,
  sizeIncreases: [
    {
      start: 25,
      increase: 1,
      max: 40,
      type: 'max'
    },
    {
      start: COMMON_SIZE_INCREASE_THRESHOLD,
      increase: 0.5,
      max: 75,
      type: 'both'
    }
  ],
  vertexCount: {
    min: 8,
    max: 13
  },
  maxReachIn: 0.1,
  minFullRadiusVertices: 4,
  color: {
    hue: {
      min: 19,
      max: 24
    },
    saturation: {
      min: 44,
      max: 60
    },
    lightness: {
      min: 28,
      max: 32
    }
  },
  craters: {
    count: {
      min: 7,
      max: 11
    },
    size: {
      min: 0.05,
      max: 0.16
    }
  },
  verticalCullRadiusMultiplier: 3
};

export const opalAsteroidBlueprint: AsteroidBlueprint = {
  type: AsteroidType.OPAL,
  velocity: DEFAULT_ASTEROID_VELOCITY,
  minSize: 100,
  maxSize: 175,
  sizeIncreases: [
    {
      start: 25,
      increase: 1,
      max: 60,
      type: 'max'
    },
    {
      start: COMMON_SIZE_INCREASE_THRESHOLD,
      increase: 0.4,
      max: 100,
      type: 'both'
    }
  ],
  vertexCount: {
    min: 11,
    max: 16
  },
  maxReachIn: 0.3,
  minFullRadiusVertices: 4,
  color: {
    hue: {
      min: 240,
      max: 250
    },
    saturation: {
      min: 9,
      max: 15
    },
    lightness: {
      min: 14,
      max: 28
    }
  },
  craters: {
    count: {
      min: 4,
      max: 6
    },
    size: {
      min: 0.075,
      max: 0.2
    }
  }
};

export const platinumAsteroidBlueprint: AsteroidBlueprint = {
  type: AsteroidType.PLATINUM,
  velocity: DEFAULT_ASTEROID_VELOCITY,
  minSize: 80,
  maxSize: 155,
  sizeIncreases: [
    {
      start: 25,
      increase: 0.75,
      max: 60,
      type: 'both'
    },
    {
      start: COMMON_SIZE_INCREASE_THRESHOLD,
      increase: 0.5,
      max: 75,
      type: 'both'
    }
  ],
  vertexCount: {
    min: 7,
    max: 11
  },
  maxReachIn: 0.3,
  minFullRadiusVertices: 1,
  color: {
    hue: {
      min: 195,
      max: 215
    },
    saturation: {
      min: 5,
      max: 15
    },
    lightness: {
      min: 60,
      max: 80
    }
  },
  craters: {
    count: {
      min: 4,
      max: 7
    },
    size: {
      min: 0.075,
      max: 0.175
    }
  }
};

// =====================================================================================
// Non-primary
// =====================================================================================

export function createIceShardBlueprint(parent: Asteroid): AsteroidBlueprint {
  return {
    ...iceAsteroidBlueprint,
    type: AsteroidType.ICE_SHARD,
    minSize: parent.r * 0.25,
    maxSize: parent.r * 0.3,
    sizeIncreases: [],
    vertexCount: {
      min: 5,
      max: 7
    },
    maxReachIn: 0.8,
    color: { ...parent.color },
    craters: {
      ...iceAsteroidBlueprint.craters,
      count: 0
    }
  };
}

// =====================================================================================
// Christmas event
// =====================================================================================

export const regularChristmasAsteroidBlueprint: AsteroidBlueprint = {
  ...regularAsteroidBlueprint,
  type: AsteroidType.REGULAR,
  sizeIncreases: [
    {
      start: 0,
      increase: 1.5,
      max: 75,
      type: 'max'
    }
  ],
  color: {
    hue: {
      min: 210,
      max: 250
    },
    saturation: {
      min: 8,
      max: 16
    },
    lightness: {
      min: 38,
      max: 56
    }
  }
};

export const snowballChristmasAsteroidBlueprint: AsteroidBlueprint = {
  type: AsteroidType.CHRISTMAS_SNOWBALL,
  velocity: DEFAULT_ASTEROID_VELOCITY,
  minSize: 175,
  maxSize: 200,
  sizeIncreases: [
    {
      start: 25,
      increase: 2,
      max: 100,
      type: 'both'
    },
    {
      start: 175,
      increase: 0.5,
      max: 100,
      type: 'both'
    }
  ],
  vertexCount: asteroidGlobalConstants.circleAsteroidVertexCount,
  maxReachIn: 0,
  minFullRadiusVertices: asteroidGlobalConstants.circleAsteroidVertexCount,
  color: {
    hue: 0,
    saturation: 0,
    lightness: 100
  },
  craters: {
    count: 0,
    size: 0
  }
};

// =====================================================================================
// Data provider
// =====================================================================================

export const startingAsteroidDataProvider: Partial<Record<AsteroidType, () => AsteroidData>> = {
  [AsteroidType.ICE]: () => ({
    iceShardBreakOffTimer: between(
      asteroidGlobalConstants.iceAsteroid.minBreakOffTime,
      asteroidGlobalConstants.iceAsteroid.maxBreakOffTime,
      { floor: false }
    )
  }),
  [AsteroidType.ACTIVE]: () => ({
    activity: {
      isVenting: false,
      age: 0,
      duration: between(
        asteroidGlobalConstants.active.minStartingQuietTime,
        asteroidGlobalConstants.active.maxStartingQuietTime,
        {
          floor: false
        }
      ),
      angle: 0,
      seed: between(0, 1000)
    }
  }),
  [AsteroidType.OPAL]: () => ({
    opalState: {
      phase: 'quiet',
      timer: 0,
      seed: between(0, 1000)
    }
  }),
  [AsteroidType.CHRISTMAS_SNOWBALL]: () => ({
    snowballLook: createSnowballLook()
  })
};
