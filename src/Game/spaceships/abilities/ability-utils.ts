import type { PlayerLoadoutConfig } from 'spaceship-survival-3/Game/core';
import { SpecialAbilityAlmanac, SpecialAbilityAlmanacEntry } from './special-ability-almanac';
import { SpecialAbilityId } from './special-ability-id';

export function getAvailableSpecialAbilities(
  loadoutConfig: PlayerLoadoutConfig,
  hiddenFilter: (entry: SpecialAbilityAlmanacEntry) => boolean = () => false
): SpecialAbilityId[] {
  return Object.values(SpecialAbilityId).filter(specialAbility => {
    const almanacEntry = SpecialAbilityAlmanac[specialAbility];

    if (loadoutConfig.players === 1 && almanacEntry.isMultiplayerOnly) {
      return false;
    }
    if (almanacEntry.hidden && !hiddenFilter(almanacEntry)) {
      return false;
    }
    return true;
  });
}
