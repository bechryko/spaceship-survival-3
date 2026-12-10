import { SpecialAbilityId } from './special-ability-id';

export const specialAbilityGlobalConstants = {
  [SpecialAbilityId.STRONGER_ENGINES]: {
    movementSpeedMultiplier: 1.25,
    activeAsteroidBlowStrengthMultiplier: 0.5,
    cargoWeightDecreaseMultiplier: 0.25
  },
  [SpecialAbilityId.BOMB]: {
    explosionDelay: 3,
    radius: 10,
    spawnYOffset: 16
  },
  [SpecialAbilityId.SHIELD_GENERATOR]: {
    duration: 3
  },
  [SpecialAbilityId.URGENT_ORDERS]: {
    cooldownMultiplier: 0.5
  },
  [SpecialAbilityId.ROCKET_SUPPORT]: {
    cooldown: 30,
    delay: 0.9,
    additionalDelayPerRocket: 0.25,
    rocketAmount: 6,
    rocketSpeed: 1500
  },
  [SpecialAbilityId.SHIELD_TUNNEL]: {
    duration: 3
  },
  [SpecialAbilityId.ASTEROID_SCANNER]: {
    duration: 3.25
  },

  // Christmas gifts
  [SpecialAbilityId.SNOWSTORM]: {
    speed: 500,
    pushForce: 100,
    pushFalloff: 0.6
  },
  [SpecialAbilityId.DEFROST_ROCKET]: {
    speed: 600,
    launchYOffset: -12
  },
  [SpecialAbilityId.DO_YOU_LIKE_MY_DECORATIONS]: {
    sizeTransform: 0.85
  }
} as const;
