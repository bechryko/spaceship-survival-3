export const spaceshipGlobalConstants = {
  surviveChancePerKnowledge: 0.005,
  maxSurviveChance: 0.45,
  cargoSpeedPercentDecreasePerKilos: 100,
  cargoScoring: {
    scoringInterval: 20, // seconds
    platinumKgBonusScore: 0.01
  },
  particleBeamEmitter: {
    color: '#b9a2ff',
    r: 2
  }
} as const;
