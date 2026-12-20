import { GAME_HEIGHT } from '../game-size';

export const spaceshipGlobalConstants = {
  defaultY: GAME_HEIGHT - 70,
  maxY: 75,
  surviveChancePerKnowledge: 0.005,
  maxSurviveChance: 0.45,
  cargoSpeedPercentDecreasePerKilos: 100,
  biomassUnitWeight: 0.5,
  cargoScoring: {
    scoringInterval: 10, // seconds
    platinumKgBonusScore: 0.005
  },
  particleBeamEmitter: {
    color: '#b9a2ff',
    r: 2
  },
  biomassGeneration: {
    startingAmount: 20,
    idle: 4,
    moving: 2
  },
  engineBoost: {
    flameColor: '#78c8ff',
    flameCoreColor: '#ebfaff'
  }
} as const;
