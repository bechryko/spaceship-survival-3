import type { AbilityProfile } from '../abilities';

export interface SpecialAbilityProfile extends AbilityProfile {
  conditions?: SpecialAbilityConditions;
}

export interface SpecialAbilityConditions {
  isMultiplayerOnly?: boolean;
  cosmicGiftsMode?: boolean;
}
