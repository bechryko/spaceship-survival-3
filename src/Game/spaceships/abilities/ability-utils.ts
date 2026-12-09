import type { PlayerLoadoutConfig } from 'spaceship-survival-3/Game/core';
import { SpecialAbilityConditions } from './spaceship-abilities';
import { specialAbilities } from './special-abilities-impl';
import { SpecialAbilityId } from './special-ability-id';

export function getAvailableSpecialAbilities(
  loadoutConfig: PlayerLoadoutConfig,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  conditionFilter: (conditions: SpecialAbilityConditions) => any = () => false
): SpecialAbilityId[] {
  return Object.values(SpecialAbilityId).filter(specialAbility => {
    const { conditions } = specialAbilities[specialAbility];
    if (!conditions) {
      return true;
    }

    if (loadoutConfig.players === 1 && conditions.isMultiplayerOnly) {
      return false;
    }
    if (Object.keys(conditions).some(cond => cond !== 'isMultiplayerOnly') && !conditionFilter(conditions)) {
      return false;
    }
    return true;
  });
}
