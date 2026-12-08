export const spaceshipGlobalConstants = {
  surviveChancePerKnowledge: 0.005,
  maxSurviveChance: 0.45,
  strongerEngines: {
    movementSpeedMultiplier: 1.25
  },
  cargoSpeedPercentDecreasePerKilos: 100,
  cargoScoring: {
    scoringInterval: 20, // seconds
    platinumKgBonusScore: 0.01
  }
} as const;
