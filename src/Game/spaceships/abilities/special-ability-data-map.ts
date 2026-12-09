import { SpecialAbilityId } from './special-ability-id';

interface SpecialAbilityData {
  name: string;
  iconId: string;
}

export const specialAbilityDataMap: Record<SpecialAbilityId, SpecialAbilityData> = {
  [SpecialAbilityId.STRONGER_ENGINES]: {
    name: 'Stronger Engines',
    iconId: 'specialAbilityStrongerEngines'
  },
  [SpecialAbilityId.BOMB]: {
    name: 'Bomb',
    iconId: 'specialAbilityBomb'
  },
  [SpecialAbilityId.SHIELD_GENERATOR]: {
    name: 'Shield Generator',
    iconId: 'specialAbilityShieldGenerator'
  },
  [SpecialAbilityId.URGENT_ORDERS]: {
    name: 'Urgent Orders',
    iconId: 'specialAbilityUrgentOrders'
  },
  [SpecialAbilityId.ROCKET_SUPPORT]: {
    name: 'Rocket Support',
    iconId: 'specialAbilityRocketSupport'
  },
  [SpecialAbilityId.REBUILD]: {
    name: 'Rebuild',
    iconId: 'specialAbilityRebuild'
  },
  [SpecialAbilityId.SHIELD_TUNNEL]: {
    name: 'Shield Tunnel',
    iconId: 'specialAbilityShieldTunnel'
  },
  [SpecialAbilityId.ASTEROID_SCANNER]: {
    name: 'Asteroid Scanner',
    iconId: 'specialAbilityAsteroidScanner'
  },

  // Christmas gifts
  [SpecialAbilityId.SNOWSTORM]: {
    name: 'Snowstorm',
    iconId: 'christmasGiftSnowstorm'
  },
  [SpecialAbilityId.DEFROST_ROCKET]: {
    name: 'Defrost Rocket',
    iconId: 'christmasGiftDefrostRocket'
  },
  [SpecialAbilityId.DO_YOU_LIKE_MY_DECORATIONS]: {
    name: 'Do You Like My Decorations?',
    iconId: 'christmasGiftDecorations'
  }
};
