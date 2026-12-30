import { AbilityClass, abilityProfiles, SpecialAbilityId } from 'spaceship-survival-3/Game/spaceships';

export const HANDBOOK_TIPS: Record<string, string[]> = {
  // Spaceships
  ['spaceship_' + AbilityClass.DESTROYER]: [
    'Both of its weapons are mounted on the wings: the rocket launcher on the left and the laser emitter on the right. That means the two sides of the ship are not equal when you line up a shot, and learning which side to put over an asteroid is a big part of mastering it.',
    `The ${abilityProfiles[AbilityClass.DESTROYER].w.name}'s cooldown is much longer than a regular rocket's, so it is worth saving for the moments that count.`,
    `Be careful with Iron asteroids! The Destroyer's power relies on its weapons, but the ${abilityProfiles[AbilityClass.DESTROYER].q.name} and the ${abilityProfiles[AbilityClass.DESTROYER].e.name} are inefficient against them. Iron asteroids also block the ${abilityProfiles[AbilityClass.DESTROYER].e.name}, so any asteroid behind them is safe. However, directing ${abilityProfiles[AbilityClass.DESTROYER].e.name} at an Iron asteroid slowly pushes it, so it is possible to alter its trajectory with this kit.`
  ],
  ['spaceship_' + AbilityClass.SCIENTIST]: [
    `The ship's abilities work together very well: the ${abilityProfiles[AbilityClass.SCIENTIST].q.name} takes asteroids apart one after another and builds up knowledge, and the ${abilityProfiles[AbilityClass.SCIENTIST].w.name} buys time when the screen gets crowded, so the ${abilityProfiles[AbilityClass.SCIENTIST].q.name} can finish its work in time. And when you find yourself in a tight situation, the ${abilityProfiles[AbilityClass.SCIENTIST].e.name} can clean the way for you.`,
    `Using ${abilityProfiles[AbilityClass.SCIENTIST].w.name} as soon as you can may sound like a good idea, but having slow and normal speed asteroids come towards you at the same time can be very dangerous. Make sure to use this ability only when you can deal with the slowed asteroids, or in a tight situation as your last resort.`
  ],
  ['spaceship_' + AbilityClass.MINER]: [
    "Because of all of the Miner's abilities are Devices, it is easy to support the other player while destroyed in multiplayer. However, deploying drones and switching on their drill mode efficiently requires good coordination between the players."
  ],
  ['spaceship_' + AbilityClass.BIOGENESIS]: [
    'Generating and hoarding biomass is the key to long survival and tools to escape tight situations. Being idle and saving up biomass can generate enough for clearing out massive waves of asteroids.',
    `The ${abilityProfiles[AbilityClass.BIOGENESIS].q.name} can be very handy even if it doesn't destroy an asteroid: pushing them away can be as valuable, if not better.`,
    `The extra duration of ${abilityProfiles[AbilityClass.BIOGENESIS].w.name} is useful when facing multiple large asteroids, so they can be destroyed once. However, against Iron asteroids the shield shatters immediately, so be careful against them!`
  ],
  ['spaceship_' + AbilityClass.CRAFTSMEN]: [],
  ['spaceship_' + AbilityClass.CRUISER]: [
    `Try going to the top of the screen as frequently as possible. It can either reset ${abilityProfiles[AbilityClass.CRUISER].q.name}'s cooldown or clear out the asteroids. But be careful, you don't have much time to react to new asteroids coming at the top.`,
    `Teleporting inside an asteroid destroys the ship immediately. But using ${abilityProfiles[AbilityClass.CRUISER].e.name} just before teleportation prevents that if the asteroid is not Iron.`
  ],

  // Special abilities
  ['special-ability_' + SpecialAbilityId.BOMB]: [
    `Because you choose when it explodes, the ${SpecialAbilityId.BOMB} is at its best when it is set off in the middle of a cluster, even if it has not touched anything. The blast scatters the group and gives you room to move.`,
    `Iron asteroids survive the contact, but the explosion still pushes them, so a ${SpecialAbilityId.BOMB} can be used to move one out of your way.`
  ],
  ['special-ability_' + SpecialAbilityId.SHIELD_GENERATOR]: [
    "Iron asteroids cannot be destroyed with the shield, and colliding with them results in the spaceship's destruction."
  ],
  ['special-ability_' + SpecialAbilityId.URGENT_ORDERS]: [
    'Use this special ability on spaceships that have combo abilities, that have to be casted at the same time.'
  ],
  ['special-ability_' + SpecialAbilityId.ROCKET_SUPPORT]: [
    'Never have more than 1 player who selected this, because you cannot use the support more that way.'
  ],
  ['special-ability_' + SpecialAbilityId.REBUILD]: ['Always a good choice when playing multiplayer.'],
  ['special-ability_' + SpecialAbilityId.SHIELD_TUNNEL]: [],
  ['special-ability_' + SpecialAbilityId.ASTEROID_SCANNER]: [
    "If you want to collect asteroid knowledge, but don't want to play with the Scientist ship, this is the ability for you.",
    "Most likely you don't want to use this special ability with the Scientist ship. Its knowledge collection is pretty strong, and other abilities are more useful than a handful of more knowledge for it."
  ],
  ['special-ability_' + SpecialAbilityId.PARTICLE_ACCELERATOR]: [
    'Using this ability with a smaller spaceship makes it possible to zip through the cut opened in the asteroids. But even with a smaller ship, you have to shoot early enough so the cut pieces fly sideways enough.',
    "Using this special ability with a Miner spaceship might sound good, but there is a catch: it will waste the Miner ship's potential to shoot 3 beams from a drone, if this depletes its charge."
  ],
  ['special-ability_' + SpecialAbilityId.COIL_OVERCHARGE]: [
    "Because Coil Overcharge's charging speed depends on the spaceship's speed, it is suggested to use it on ships with high engine power or a loadout that prefers moving a lot."
  ],
  ['special-ability_' + SpecialAbilityId.CAPTURE_NET]: [
    'Use it if you have solutions to clear out or push away multiple asteroids at the same time.'
  ]
};
