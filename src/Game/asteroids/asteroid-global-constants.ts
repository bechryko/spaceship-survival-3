export const asteroidGlobalConstants = {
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
    minStartingQuietTime: 2,
    maxStartingQuietTime: 3.5
  },
  platinum: {
    pieceMinWeight: 50,
    pieceMaxWeight: 200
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
