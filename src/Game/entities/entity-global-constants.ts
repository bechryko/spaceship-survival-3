export const entityGlobalConstants = {
  explosion: {
    duration: 0.6
  },
  scienceProbe: {
    flySpeed: 150,
    transferSpeed: 450,
    minAnalysisTime: 0.5,
    maxAnalysisTime: 1.5,
    minAnalysisTimeAsteroidSize: 50,
    maxAnalysisTimeAsteroidSize: 200
  },
  shieldTunnel: {
    yMargin: 15,
    height: 100,
    shatterDuration: 1,
    cornerRadius: 10
  },
  platinumPiece: {
    weightSizeMultiplier: 0.04
  }
} as const;
