import { SpecialAbilityId } from './special-ability-id';

export const specialAbilityIconMap: Record<SpecialAbilityId, string> = {
  [SpecialAbilityId.STRONGER_ENGINES]: 'specialAbilityStrongerEngines',
  [SpecialAbilityId.BOMB]: 'specialAbilityBomb',
  [SpecialAbilityId.SHIELD_GENERATOR]: 'specialAbilityShieldGenerator',
  [SpecialAbilityId.URGENT_ORDERS]: 'specialAbilityUrgentOrders',
  [SpecialAbilityId.ROCKET_SUPPORT]: 'specialAbilityRocketSupport',
  [SpecialAbilityId.REBUILD]: 'specialAbilityRebuild',
  [SpecialAbilityId.SHIELD_TUNNEL]: 'specialAbilityShieldTunnel',
  [SpecialAbilityId.ASTEROID_SCANNER]: 'specialAbilityAsteroidScanner',
  [SpecialAbilityId.PARTICLE_ACCELERATOR]: 'specialAbilityParticleAccelerator',
  // Christmas gifts
  [SpecialAbilityId.SNOWSTORM]: 'christmasGiftSnowstorm',
  [SpecialAbilityId.DEFROST_ROCKET]: 'christmasGiftDefrostRocket',
  [SpecialAbilityId.DO_YOU_LIKE_MY_DECORATIONS]: 'christmasGiftDecorations'
};
