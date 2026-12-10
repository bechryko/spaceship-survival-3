import { AbilityClass } from './ability-class';

export const abilityGlobalConstants = {
  [AbilityClass.DESTROYER]: {
    q: {
      sideXOffset: 26,
      launchYOffset: 8,
      rocketSpeed: 800
    },
    e: {
      duration: 2,
      laserWidth: 14,
      sideXOffset: 26, // same as for rocket
      launchYOffset: 14
    }
  },
  [AbilityClass.SCIENTIST]: {
    q: {
      maxFlightTime: 1.25,
      noseOffset: 32
    },
    w: {
      shockwaveSlow: 0.4,
      shockwaveSpeed: 1600
    },
    e: {
      maxDuration: 6,
      cooldownMultiplier: 3.5,
      rampIn: 0.2,
      rampOut: 0.25,
      noseOffset: 32,
      range: 250,
      halfAngle: (45 / 2 / 180) * Math.PI,
      nozzleHalfWidth: 6,
      backAcceleration: 240,
      sideAcceleration: 100,
      falloff: 0.8,
      referenceRadius: 90,
      minInertia: 0.7,
      maxInertia: 1.6
    }
  }
} as const;
