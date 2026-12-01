import type { PlayerLoadoutConfig } from 'spaceship-survival-3/Game/core';
import { SpecialAbilityAlmanac } from './special-ability-almanac';
import { SpecialAbilityId } from './special-ability-id';

export function getAvailableSpecialAbilities(loadoutConfig: PlayerLoadoutConfig): SpecialAbilityId[] {
  return Object.values(SpecialAbilityId).filter(
    specialAbility => loadoutConfig.players > 1 || !SpecialAbilityAlmanac[specialAbility].isMultiplayerOnly
  );
}
