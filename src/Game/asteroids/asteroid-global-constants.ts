export const asteroidGlobalConstants = {
  defaultSpeed: 140,
  circleAsteroidVertexCount: 72,
  outlineWidth: 5,
  iceAsteroid: {
    minBreakOffTime: 1,
    maxBreakOffTime: 4,
    minDestructionShardRelease: 4,
    maxDestructionShardRelease: 6
  },
  stargrazingAsteroid: {
    maxReachIn: 0.2,
    speed: 1700,
    delay: 2,
    tailLength: 7
  },
  active: {
    minStartingQuietTime: 1.5,
    maxStartingQuietTime: 2.5
  },
  platinum: {
    pieceMinWeight: 25,
    pieceMaxWeight: 150
  },
  christmasSnowball: {
    haloRadiusMultiplier: 1.35,
    minDestructionIceRelease: 3,
    maxDestructionIceRelease: 5
  },
  christmasBulb: {
    shatterExplosionRadiusMultiplier: 0.85
  }
} as const;
