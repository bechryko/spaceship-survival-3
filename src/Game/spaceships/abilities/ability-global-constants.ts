import { AbilityClass } from './ability-class';

// for the Destroyer's rocket and laser
const sideXOffset = 18;

export const abilityGlobalConstants = {
  [AbilityClass.DESTROYER]: {
    q: {
      sideXOffset,
      launchYOffset: 8,
      rocketSpeed: 800
    },
    e: {
      duration: 2,
      laserWidth: 14,
      sideXOffset,
      launchYOffset: 14
    }
  },
  [AbilityClass.SCIENTIST]: {
    q: {
      maxFlightTime: 1.25,
      noseOffset: 32
    },
    w: {
      duration: 5,
      chemicalColors: ['#ff6565', '#ff7949', '#ffab3e']
    },
    e: {
      maxDuration: 6,
      cooldownMultiplier: 3,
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
  },
  [AbilityClass.MINER]: {
    q: {
      droneYOffset: 10,
      droneRadius: 16,
      droneDurability: 2
    },
    w: {
      particleBeamSideAngle: Math.PI / 6
    },
    e: {
      range: 100
    }
  },
  [AbilityClass.BIOGENESIS]: {
    q: {
      biomassCost: 15,
      launchYOffset: -14,
      rocketSpeed: 500
    },
    w: {
      biomassCost: 30,
      supportingRange: 100
    },
    e: {
      biomassCost: 40
    }
  },
  [AbilityClass.CRAFTSMEN]: {
    specialAbilityCooldownMultiplier: 0.7,
    w: {
      duration: 5,
      returnDelay: 1.5
    }
  },
  [AbilityClass.CRUISER]: {
    q: {
      boostDuration: 4,
      boostedFlameMaxLength: 100,
      boostedFlameFlicker: 20,
      explosionSize: 120,
      explosionColor: '#78c8ff',
      explosionPower: 300,
      explosionDestroyRadius: 45
    },
    w: {
      teleportCooldown: 2.5,
      plasmaDirections: 12
    },
    e: {
      armorDuration: 1.5,
      overloadDuration: 5,
      overloadSpeedMultiplier: 0.25
    }
  }
} as const;
