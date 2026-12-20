import { entityGlobalConstants } from 'spaceship-survival-3/Game/entities';
import {
  SpaceshipAbilityType,
  SpecialAbilityConditions,
  specialAbilityGlobalConstants,
  SpecialAbilityId,
  specialAbilityProfiles
} from 'spaceship-survival-3/Game/spaceships';

export interface SpecialAbilityDefinition {
  id: SpecialAbilityId;
  name: string;
  type: SpaceshipAbilityType;
  activation: 'passive' | 'active' | 'active-reactivate';
  summary: string;
  shortDescription: string;
  longDescription: string[];
  cooldown?: number;
  conditions?: SpecialAbilityConditions;
}

const SPECIAL_ABILITY_DESCRIPTIONS: Partial<
  Record<
    SpecialAbilityId,
    {
      activation: 'passive' | 'active' | 'active-reactivate';
      summary: string;
      shortDescription: string;
      longDescription: string[];
    }
  >
> = {
  [SpecialAbilityId.BOMB]: {
    activation: 'active-reactivate',
    summary: 'Shoots a slow bomb forward that you can set off at the right moment.',
    shortDescription: `Shoots a slow bomb forward. It explodes when you press R again, after ${specialAbilityGlobalConstants[SpecialAbilityId.BOMB].explosionDelay} seconds, or when it touches an asteroid, which it destroys. The blast pushes nearby asteroids away from its center.`,
    longDescription: [
      `Shoots a slow bomb forward. It explodes when you press R again, after ${specialAbilityGlobalConstants[SpecialAbilityId.BOMB].explosionDelay} seconds, or when it touches an asteroid, which it destroys. The blast pushes nearby asteroids away from its center in a medium range, regardless of the cause of its detonation. The cooldown starts after the bomb has detonated.`
    ]
  },
  [SpecialAbilityId.SHIELD_GENERATOR]: {
    activation: 'active',
    summary: 'Makes the ship immune to asteroids for a short time.',
    shortDescription: `Creates an asteroid shield for ${specialAbilityGlobalConstants[SpecialAbilityId.SHIELD_GENERATOR].duration} seconds, so colliding with them destroys them.`,
    longDescription: [
      `Creates a shield for ${specialAbilityGlobalConstants[SpecialAbilityId.SHIELD_GENERATOR].duration} seconds. Colliding with an asteroid with it destroys them instead of getting destroyed, but Iron asteroids cannot be destroyed with this, and colliding with them results in the spaceship's destruction.`,
      `The hitbox of the spaceship doesn't change despite the visuals, so when an asteroid collides with only the shield nothing happens.`
    ]
  },
  [SpecialAbilityId.URGENT_ORDERS]: {
    activation: 'active',
    summary: 'Cuts down the remaining cooldown of your other abilities.',
    shortDescription: 'Halves all active cooldowns of your other abilities.',
    longDescription: [
      "Halves all active cooldowns of your other abilities. Doesn't touch ready abilities or abilities casted later.",
      "If cast from another player's spaceship, their special ability's cooldown is also reduced."
    ]
  },
  [SpecialAbilityId.ROCKET_SUPPORT]: {
    activation: 'active',
    summary: 'Calls support from your fleet to shoot rockets in your aid.',
    shortDescription: `After a ${specialAbilityGlobalConstants[SpecialAbilityId.ROCKET_SUPPORT].delay}-second delay your fleet shoots ${specialAbilityGlobalConstants[SpecialAbilityId.ROCKET_SUPPORT].rocketAmount} powerful rockets in random positions from behind you. This ability has a shared cooldown across all spaceships.`,
    longDescription: [
      `Calls support from your fleet that sends ${specialAbilityGlobalConstants[SpecialAbilityId.ROCKET_SUPPORT].rocketAmount} rockets in your aid after a ${specialAbilityGlobalConstants[SpecialAbilityId.ROCKET_SUPPORT].delay}-second delay. The rockets are positioned horizontally randomly, and are flying upwards.`,
      'These rocket are from the more powerful ones, which means on hit they can push Iron asteroids.',
      'This ability has a shared cooldown across all spaceships, so only one player should select it for maximum usage.'
    ]
  },
  [SpecialAbilityId.REBUILD]: {
    activation: 'active',
    summary: "Rebuilds the destroyed spaceship, even if it's your own!",
    shortDescription: 'Rebuilds the destroyed spaceship if there is where the intact ship is.',
    longDescription: [
      "Rebuilds the other player's spaceship if destroyed, or yours, because it's a Device ability. The ship gets rebuilt where the other spaceship is at the moment."
    ]
  },
  [SpecialAbilityId.SHIELD_TUNNEL]: {
    activation: 'active',
    summary: 'Creates a shield tunnel for all spaceships to traverse space safely.',
    shortDescription: `Creates a tunnel so that every spaceship is protected by it for ${specialAbilityGlobalConstants[SpecialAbilityId.SHIELD_TUNNEL].duration} seconds.`,
    longDescription: [
      `Creates a shield tunnel so that every spaceship is protected and can move safely inside it. It lasts ${specialAbilityGlobalConstants[SpecialAbilityId.SHIELD_TUNNEL].duration} seconds.`,
      'An Iron asteroid shatters the tunnel on contact, every other asteroid is destroyed immediately.'
    ]
  },
  [SpecialAbilityId.ASTEROID_SCANNER]: {
    activation: 'active',
    summary: 'Scans asteroid in front of the spaceship.',
    shortDescription: `Starts an asteroid scanner that lasts ${specialAbilityGlobalConstants[SpecialAbilityId.ASTEROID_SCANNER].duration} seconds, scanning asteroid in front of the spaceship. Completed scan levels award asteroid knowledge.`,
    longDescription: [
      `Starts an asteroid scanner that lasts ${specialAbilityGlobalConstants[SpecialAbilityId.ASTEROID_SCANNER].duration} seconds, scanning asteroid in front of the spaceship in a medium-sized cone shape. Scanning an asteroid is continuously giving scan level (approximately ${(1 / entityGlobalConstants.asteroidScanner.scanSpeed).toFixed(2)}s per level), and for each completed scan level an asteroid knowledge is gained for the spaceship.`,
      'The asteroid scan level is cumulative across multiple scanning players, as well as between science probes and asteroid scanners.'
    ]
  },
  [SpecialAbilityId.PARTICLE_ACCELERATOR]: {
    activation: 'active',
    summary: 'Shoots a particle beam that cuts asteroids in half.',
    shortDescription: 'Shoots a particle beam that cuts asteroids it goes through, even Iron ones.',
    longDescription: [
      'Shoots a particle beam forward that cuts through all asteroids, even Iron ones. The remaining pieces have a small sideways velocity, opening a path to pass through.',
      'All Miner drones deployed will also shoot a single particle beam, if they are charged. This depletes their charge.',
      'Cannot be used if the spaceship is destroyed and there are no charged drones deployed.'
    ]
  },
  [SpecialAbilityId.COIL_OVERCHARGE]: {
    activation: 'passive',
    summary: 'Movement charges a huge electric coil that can destroy nearby asteroids.',
    shortDescription:
      'Movement charges the spaceship, and if the charge is full, a lightning strikes to the nearest asteroid above the spaceship.',
    longDescription: [
      'Movement charges the spaceship, higher speed charges it more. An engine power 3 spaceship charges it with roughly 6 seconds of continuous movement.',
      "If the charge is full, a lightning strikes to the nearest asteroid above the spaceship, destroying it, except if it's an Iron asteroid."
    ]
  },
  [SpecialAbilityId.CAPTURE_NET]: {
    activation: 'active',
    summary: 'Captures all incoming asteroids at the top of the screen.',
    shortDescription: `Creates a net for ${entityGlobalConstants.captureNet.duration} seconds on the top of the screen that captures all incoming asteroids. At the end of the duration, all of them are released with their previous movement speed.`,
    longDescription: [
      `Creates a metal net for ${entityGlobalConstants.captureNet.duration} seconds on the top of the screen that captures all incoming asteroids. At the end of the duration, all of them are released with their previous movement speed restored.`
    ]
  }
};

export const SPECIAL_ABILITY_ORDER: SpecialAbilityId[] = [
  SpecialAbilityId.BOMB,
  SpecialAbilityId.SHIELD_GENERATOR,
  SpecialAbilityId.ROCKET_SUPPORT,
  SpecialAbilityId.URGENT_ORDERS,
  SpecialAbilityId.ASTEROID_SCANNER,
  SpecialAbilityId.REBUILD,
  SpecialAbilityId.SHIELD_TUNNEL,
  SpecialAbilityId.PARTICLE_ACCELERATOR,
  SpecialAbilityId.COIL_OVERCHARGE,
  SpecialAbilityId.CAPTURE_NET
];

export const SPECIAL_ABILITY_CATALOG: readonly SpecialAbilityDefinition[] = SPECIAL_ABILITY_ORDER.map(key => {
  if (!SPECIAL_ABILITY_DESCRIPTIONS[key]) {
    throw new Error('No description provided for special ability ' + key);
  }

  const { activation, summary, shortDescription, longDescription } = SPECIAL_ABILITY_DESCRIPTIONS[key]!;
  const specialAbilityId = key as SpecialAbilityId;
  const { name, type, cooldown, conditions } = specialAbilityProfiles[specialAbilityId];

  return {
    id: specialAbilityId,
    name,
    type,
    activation,
    summary,
    shortDescription,
    longDescription,
    cooldown,
    conditions
  };
});

export const SPECIAL_ABILITY_GRID_COLUMNS = 7;
export const SPECIAL_ABILITY_GRID_ROWS = 2;

export function getSpecialAbility(id?: string | null): SpecialAbilityDefinition | undefined {
  return SPECIAL_ABILITY_CATALOG.find(ability => ability.id === id);
}
