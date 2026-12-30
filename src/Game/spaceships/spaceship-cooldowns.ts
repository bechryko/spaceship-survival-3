// This has no imports on purpose: what it needs of a spaceship is described here, so it can be used anywhere without
// creating circular imports.

interface CooldownSpaceship {
  abilities: {
    r: object;
    profile: { specialAbilityCooldownMultiplier?: number };
  };
}

export function getAbilityCooldown(
  spaceship: CooldownSpaceship,
  ability: object,
  abilityProfile: { cooldown: number },
  state: { cooldownMultiplier: number }
): number {
  const specialAbilityMultiplier =
    ability === spaceship.abilities.r ? (spaceship.abilities.profile.specialAbilityCooldownMultiplier ?? 1) : 1;

  return abilityProfile.cooldown * specialAbilityMultiplier * state.cooldownMultiplier;
}
