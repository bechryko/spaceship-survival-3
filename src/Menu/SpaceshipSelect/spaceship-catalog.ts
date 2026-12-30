import type { PlayerControlsSettings } from 'spaceship-survival-3/context';
import { entityGlobalConstants } from 'spaceship-survival-3/Game/entities';
import {
  ASTEROID_SIZE_LEVEL_SURVIVE_CHANCE_MAP_FOR_MINER,
  AbilityClass,
  SpaceshipAbilityType,
  type SpaceshipShape,
  SpecialAbilityId,
  abilityGlobalConstants,
  abilityProfiles,
  spaceshipAbilityClassShipShapeMap,
  spaceshipGlobalConstants
} from 'spaceship-survival-3/Game/spaceships';
import { SPECIAL_ABILITY_ORDER } from '../SpecialAbilitySelect/special-ability-catalog';

export interface SpaceshipDefinition {
  id: AbilityClass;
  name: string;
  description: string;
  speedLevel: number;
  difficultyLevel: number;
  startingKnowledge?: number;
  passiveAbility?: SpaceshipPassiveAbilityInfo;
  abilities: readonly SpaceshipAbilityInfo[];
  suggestedSpecialAbilities: string[];
  shape: SpaceshipShape;
  isHighlighted?: boolean;
}

export interface SpaceshipAbilityInfo {
  type: SpaceshipAbilityType;
  keyName: keyof PlayerControlsSettings;
  name: string;
  shortDescription: string;
  selectionHighlights?: string[];
  longDescription: string[];
  cooldown: number;
  isHoldable?: boolean;
}

type SpaceshipPassiveAbilityInfo = Pick<
  SpaceshipAbilityInfo,
  'name' | 'shortDescription' | 'selectionHighlights' | 'longDescription'
>;

type SpaceshipAbilityDescription = Pick<
  SpaceshipAbilityInfo,
  'shortDescription' | 'selectionHighlights' | 'longDescription'
>;

const SPACESHIP_DESCRIPTIONS: Record<
  AbilityClass,
  {
    name: string;
    description: string;
    difficultyLevel: number;
    passiveAbility?: SpaceshipPassiveAbilityInfo;
    abilities: SpaceshipAbilityDescription[];
    suggestedSpecialAbilities: SpecialAbilityId[];
    isHighlighted?: boolean;
  }
> = {
  [AbilityClass.DESTROYER]: {
    name: 'Destroyer',
    description:
      'A spaceship equipped with the best weapons available: a rocket launcher on one wing, a long-range laser on the other.',
    difficultyLevel: 2,
    abilities: [
      {
        shortDescription: 'Fires a rocket from the left wing that destroys the first asteroid it hits.',
        longDescription: [
          `Fires a rocket from the left wing that flies straight up at high speed. It explodes on the first asteroid it touches and destroys it, however big it is. The cooldown starts in the moment of fire, not when the rocket hits.`
        ]
      },
      {
        shortDescription: 'Instantly reloads the Rocket.',
        longDescription: [
          "Instantly resets the cooldown of the rocket, so you can fire another one straight away. The ability is disabled when the rocket is ready to use, so you can't waste it on nothing."
        ]
      },
      {
        shortDescription: `Fires a laser from the right wing for ${abilityGlobalConstants[AbilityClass.DESTROYER].e.duration} seconds that destroys everything it touches.`,
        longDescription: [
          `Switches on a laser from the right wing that lasts ${abilityGlobalConstants[AbilityClass.DESTROYER].e.duration} seconds and follows the ship as it moves. Every asteroid the beam touches is destroyed. The cooldown starts when the beam ends.`
        ]
      }
    ],
    suggestedSpecialAbilities: [
      SpecialAbilityId.BOMB,
      SpecialAbilityId.SHIELD_GENERATOR,
      SpecialAbilityId.COIL_OVERCHARGE
    ]
  },
  [AbilityClass.SCIENTIST]: {
    name: 'Scientist Lab-ship',
    description:
      'A spaceship to bring scientists closer to understanding our universe. Its storage is loaded with probes ready to uncover the mysteries of asteroids.',
    difficultyLevel: 3,
    abilities: [
      {
        shortDescription: `Launches a probe forward that can attach to an asteroid within ${abilityGlobalConstants[AbilityClass.SCIENTIST].q.maxFlightTime} seconds, then analyze it, destroying the asteroid and looking for a new one. For each analysis the spaceship gets a knowledge point, that gives ${spaceshipGlobalConstants.surviveChancePerKnowledge * 100}% chance to survive an asteroid hit (max: ${spaceshipGlobalConstants.maxSurviveChance * 100}%).`,
        longDescription: [
          `Launches a probe forward that gets destroyed in ${abilityGlobalConstants[AbilityClass.SCIENTIST].q.maxFlightTime} seconds. But if it reaches an asteroid, it attaches to its surface and analyzes it. After ${entityGlobalConstants.scienceProbe.minAnalysisTime}-${entityGlobalConstants.scienceProbe.maxAnalysisTime} seconds (depending on the asteroid's size) the analysis is complete and the asteroid explodes, but if there is another asteroid nearby, the probe attaches to that (preferring asteroids higher on the screen), and this goes on in a chain.`,
          'For each analysis the spaceship gets an asteroid knowledge point.',
          "If this ability is cast from another player's spaceship, they get the knowledge point."
        ]
      },
      {
        shortDescription: `Releases chemicals forward for ${abilityGlobalConstants[AbilityClass.SCIENTIST].w.duration} seconds. Asteroids that go inside lose their abilities.`,
        longDescription: [
          `Releases chemicals forward for ${abilityGlobalConstants[AbilityClass.SCIENTIST].w.duration} seconds that stay on the screen for a few seconds. Asteroids that go inside the cloud lose all their abilities.`
        ]
      },
      {
        shortDescription: `Shoots plasma forward for at most ${abilityGlobalConstants[AbilityClass.SCIENTIST].e.maxDuration} seconds, that blows asteroids backwards and slightly sideways. The ability can be reactivated to end it early, and the cooldown is always the used duration times ${abilityGlobalConstants[AbilityClass.SCIENTIST].e.cooldownMultiplier}.`,
        longDescription: [
          `Shoots plasma forward for at most ${abilityGlobalConstants[AbilityClass.SCIENTIST].e.maxDuration} seconds in a good range, that blows asteroids backwards and slightly sideways. It is not an instant push, it takes time to redirect fully an asteroid's movement with the jet.`,
          `The ability can be reactivated to end it early, and the cooldown is always the used duration times ${abilityGlobalConstants[AbilityClass.SCIENTIST].e.cooldownMultiplier}. (This is affected by the game mode cooldown modifiers.)`
        ]
      }
    ],
    suggestedSpecialAbilities: [SpecialAbilityId.URGENT_ORDERS]
  },
  [AbilityClass.MINER]: {
    name: 'PASM-77 "Miner"',
    description:
      "The Particle Accelerator Supported Miner is the newest model of high-tech asteroid miner spaceships. It's slow and bulky, but is excellent at getting rid of asteroids.",
    difficultyLevel: 4,
    passiveAbility: {
      name: 'Reinforced Hull',
      shortDescription: `The ship is immune against asteroids that have been cut 2 times, and has a bonus ${ASTEROID_SIZE_LEVEL_SURVIVE_CHANCE_MAP_FOR_MINER[1] * 100}% chance against uncut asteroids and ${ASTEROID_SIZE_LEVEL_SURVIVE_CHANCE_MAP_FOR_MINER[2] * 100}% chance against asteroids cut once.`,
      longDescription: [
        `The Miner's hull is reinforced so it has an extra chance of surviving asteroid hits. It has a bonus ${ASTEROID_SIZE_LEVEL_SURVIVE_CHANCE_MAP_FOR_MINER[1] * 100}% chance against uncut asteroids, ${ASTEROID_SIZE_LEVEL_SURVIVE_CHANCE_MAP_FOR_MINER[2] * 100}% chance against asteroids cut once and is immune against ice shards and asteroids cut 2 times.`
      ]
    },
    abilities: [
      {
        shortDescription: `Deploys a drone that destroys the first ${abilityGlobalConstants[AbilityClass.MINER].q.droneDurability} asteroids that touch it.`,
        longDescription: [
          `Deploys a miner drone that is hovering in place, but destroying non-Iron asteroids touched. It has a durability of ${abilityGlobalConstants[AbilityClass.MINER].q.droneDurability}, and loses one for each asteroid destroyed.`,
          'The drone, similarly to the Miner, is immune to ice shards and asteroids cut 2 times.',
          'When deployed, its particle accelerator is charged, and its drill mode is off.'
        ]
      },
      {
        shortDescription:
          'Shoot 3 particle beams from the ship and all charged drones that cut asteroids. Asteroids cut at least 3 times are destroyed.',
        longDescription: [
          'Shoots 3 particle beams that cut asteroids along the beam lines. Asteroids cut at least 3 times are destroyed.',
          'The drones repeat this ability, but that uses up their charge.',
          "Iron asteroids can also be cut, but cutting them at least 3 times doesn't destroy them.",
          'Cannot be used if the spaceship is destroyed and there are no charged drones deployed.'
        ]
      },
      {
        shortDescription:
          "Turns a nearby drone's drill mode on. The drone then starts flying upwards, drilling a tunnel in any asteroid it touches, destroying it if it reaches its center and pushing back nearby asteroids.",
        longDescription: [
          "Turns a nearby drone's drill mode on. The drone then starts flying upwards, slowly drilling a tunnel in any asteroid it touches, destroying it if it reaches the asteroid's center and pushing back nearby asteroids. If it goes past the asteroid's center, it leaves the rock on the other side, leaving it cut in 2 parts, and continues flying upwards.",
          'Drones can drill into Iron asteroids, but they cannot destroy them at their center, they just continue drilling.',
          'A drone can drill into any number of overlapping asteroids at the same time.',
          `Drilling drones can also use ${abilityProfiles[AbilityClass.MINER].q.name} as long as they still have a charge.`,
          'Drilling drones have infinite durability, but after some time they leave the screen at the top, losing signal from the Miner and getting never to be seen again.'
        ]
      }
    ],
    suggestedSpecialAbilities: [SpecialAbilityId.CAPTURE_NET],
    isHighlighted: true
  },
  [AbilityClass.BIOGENESIS]: {
    name: 'Biogenesis Ship',
    description:
      '"The Biogenesis Ark will be the future of humanity in distant galaxies!" Or, for now, just a gene-modified plant-growing ship that produces so much biomass that rockets, shields and all kinds of tools can be created from them.',
    difficultyLevel: 2,
    passiveAbility: {
      name: 'Agriculture',
      shortDescription: `The ship is producing ${spaceshipGlobalConstants.biomassGeneration.idle} biomass per seconds, or ${spaceshipGlobalConstants.biomassGeneration.moving} per seconds while moving. It starts with ${spaceshipGlobalConstants.biomassGeneration.startingAmount} biomass in its cargo.`,
      longDescription: [
        `The plants growing on the ship produce ${spaceshipGlobalConstants.biomassGeneration.idle} biomass per seconds. Each unit of biomass weighs ${spaceshipGlobalConstants.biomassUnitWeight} kg.`,
        `While the ship is moving, biomass has to be spent on fuel, so only ${spaceshipGlobalConstants.biomassGeneration.moving} is produced per seconds.`,
        `The spaceship starts with ${spaceshipGlobalConstants.biomassGeneration.startingAmount} units of biomass in its cargo.`
      ]
    },
    abilities: [
      {
        shortDescription: `Shoots a rocket that has ${entityGlobalConstants.rocket.biomass.destroyChance * 100}% chance to destroy the first asteroid hit. If unsuccessful, pushes away nearby asteroids.`,
        selectionHighlights: [`Biomass cost: ${abilityGlobalConstants[AbilityClass.BIOGENESIS].q.biomassCost}`],
        longDescription: [
          `Shoots a weaker biomass rocket that moves slower than a regular one and has ${entityGlobalConstants.rocket.biomass.destroyChance * 100}% chance to destroy the first asteroid it hits.`,
          "If it doesn't destroy the asteroid it hits, it explodes in a small radius that pushes away nearby asteroids.",
          `It costs ${abilityGlobalConstants[AbilityClass.BIOGENESIS].q.biomassCost} biomass to use.`
        ]
      },
      {
        shortDescription: `Deploys a shield in front of the ship that protects from the first asteroid it collides with, and for ${entityGlobalConstants.celluloseShield.hitDelay}s after it. Any number of shields can be stacked. Can be given to nearby players with less layers of shield than you.`,
        selectionHighlights: [`Biomass cost: ${abilityGlobalConstants[AbilityClass.BIOGENESIS].w.biomassCost}`],
        longDescription: [
          `Deploys a cellulose shield in front of the ship that protects from the first asteroid it collides with. After the hit for ${entityGlobalConstants.celluloseShield.hitDelay} seconds the shield is still active and protecting, then falls apart.`,
          "Activating the ability while already having a cellulose shield deploys it in front of the previous one, and this can be stacked any number of times, however each shield's arc is larger, so it is easier to be hit.",
          'If activated while being nearby another player who has less layers of cellulose shield than you will give them the new layer of shield.',
          `It costs ${abilityGlobalConstants[AbilityClass.BIOGENESIS].w.biomassCost} biomass to use.`
        ]
      },
      {
        shortDescription:
          'Shoots a biomass gel that slows down asteroids to a very slow speed when getting in contact with it.',
        selectionHighlights: [`Biomass cost: ${abilityGlobalConstants[AbilityClass.BIOGENESIS].e.biomassCost}`],
        longDescription: [
          'Shoots a biomass gel that slows down asteroids getting in contact with it to a certain, very slow speed. Each asteroid drains its area, depending on its size.',
          `It costs ${abilityGlobalConstants[AbilityClass.BIOGENESIS].e.biomassCost} biomass to use.`
        ]
      }
    ],
    suggestedSpecialAbilities: [
      SpecialAbilityId.SHIELD_GENERATOR,
      SpecialAbilityId.PARTICLE_ACCELERATOR,
      SpecialAbilityId.CAPTURE_NET
    ],
    isHighlighted: true
  },
  [AbilityClass.CRAFTSMEN]: {
    name: "Craftsmen's ship",
    description:
      'A medium-sized ship made of parts that can be taken off and put back. Its four wings are tools as much as they are armor.',
    difficultyLevel: 2,
    abilities: [
      {
        shortDescription:
          "Throws off one of the ship's wings as a weak projectile that destroys the first asteroid it hits. The ship's hitbox gets smaller with every wing lost.",
        longDescription: [
          'Ejects one of the remaining wings. It flies straight up as a weak projectile and destroys the first asteroid it hits. Iron asteroids cannot be destroyed by it.',
          'Losing a wing changes the shape of the spaceship, and its hitbox with it. The ability is disabled if the ship has no wings remaining.'
        ]
      },
      {
        shortDescription: `For ${abilityGlobalConstants[AbilityClass.CRAFTSMEN].w.duration} seconds, destroyed asteroids bring back the lost wings of the ship after a ${abilityGlobalConstants[AbilityClass.CRAFTSMEN].w.returnDelay}-second delay.`,
        longDescription: [
          `For ${abilityGlobalConstants[AbilityClass.CRAFTSMEN].w.duration} seconds, every destroyed asteroid helps the ship to get a lost wing back: one of size level 1 is worth a whole wing, one of size level 2 is worth half a wing, and one of size level 3 is worth a quarter of a wing.`,
          `When the amount collected reaches a whole wing, the wing is given back after a ${abilityGlobalConstants[AbilityClass.CRAFTSMEN].w.returnDelay}-second delay. Progress towards more wings than the ship can have is lost, and so is any unfinished progress when the ability ends.`,
          'The cooldown starts when the ability ends.'
        ]
      },
      {
        shortDescription: `Pauses the game to craft a different special ability for the spaceship. Its special abilities have ${Math.round((1 - abilityGlobalConstants[AbilityClass.CRAFTSMEN].specialAbilityCooldownMultiplier) * 100)}% shorter cooldowns.`,
        longDescription: [
          'The spaceship has no special ability at the start. Using this ability pauses the game and opens the crafting menu. Browse the special abilities with the movement keys, use the ability again to select the highlighted one, or press the key of the first ability to cancel.',
          'Only a different special ability than the current one can be selected. The new special ability is ready to use immediately. If the previous one still has an active effect, like a shield, the effect stays.',
          'In multiplayer, the other player cannot do anything while the crafting menu is open.',
          `The cooldowns of the special abilities are ${Math.round((1 - abilityGlobalConstants[AbilityClass.CRAFTSMEN].specialAbilityCooldownMultiplier) * 100)}% shorter on this spaceship. Passive special abilities are not affected.`,
          'The cooldown starts when a special ability is selected. Cancelling the selection costs nothing.'
        ]
      }
    ],
    suggestedSpecialAbilities: [],
    isHighlighted: true
  },
  [AbilityClass.CRUISER]: {
    name: 'Cruiser',
    description:
      'A small, fast ship with a dangerous quest. Its engines are strong enough to outrun trouble, and its armor is there for when they are not.',
    difficultyLevel: 4,
    abilities: [
      {
        shortDescription:
          'Turns on stronger engines that destroy asteroids behind the ship. At the moment of the activation a large explosion comes out of the engines, pushing back nearby asteroids.',
        longDescription: [
          'Turns on stronger engines that increase flame size and destroy asteroids behind the ship.',
          'At the moment of the activation a large explosion comes out of the engines, pushing back nearby asteroids. Asteroids very close to the engine explosion are destroyed.'
        ]
      },
      {
        shortDescription: `Hold down to fly upwards. If released, the ship is falling with the same speed as regular asteroids. Reaching the top teleports the ship back to its initial level, and if ${abilityProfiles[AbilityClass.CRUISER].q.name} is active, releasing plasma projectiles, otherwise resetting ${abilityProfiles[AbilityClass.CRUISER].q.name}.`,
        longDescription: [
          "Hold down to fly upwards with the spaceship's movement speed. If released, the ship is falling with the same speed as regular asteroids until returned to its initial level.",
          `If the ship reaches the highest level it can fly to, it is teleported back to its initial level. The teleport resets the cooldown of ${abilityProfiles[AbilityClass.CRUISER].q.name}, but puts ${abilityProfiles[AbilityClass.CRUISER].w.name} on a ${abilityGlobalConstants[AbilityClass.CRUISER].w.teleportCooldown} seconds cooldown.`,
          `If ${abilityProfiles[AbilityClass.CRUISER].q.name} was active at the moment of the teleportation, ${abilityGlobalConstants[AbilityClass.CRUISER].w.plasmaDirections} plasma projectiles are released from there in evenly spread directions. They fly in a straight line and destroy every asteroid they go through, including Iron asteroids.`
        ]
      },
      {
        shortDescription: `For ${abilityGlobalConstants[AbilityClass.CRUISER].e.armorDuration} seconds the first asteroid that hits the ship is destroyed instead of the ship. If the armor is not used up, the engines overloaded and the ship loses most of its mobility.`,
        longDescription: [
          `Reinforces the hull for ${abilityGlobalConstants[AbilityClass.CRUISER].e.armorDuration} seconds. The first asteroid that hits the ship during this time is destroyed instead of the ship, and the armor is used up.`,
          `If the armor is not used up in ${abilityGlobalConstants[AbilityClass.CRUISER].e.armorDuration} seconds, the engines overload for ${abilityGlobalConstants[AbilityClass.CRUISER].e.overloadDuration} seconds. During the overload ${abilityProfiles[AbilityClass.CRUISER].q.name} and ${abilityProfiles[AbilityClass.CRUISER].w.name} cannot be used, and the spaceship's movement speed is reduced by ${(1 - abilityGlobalConstants[AbilityClass.CRUISER].e.overloadSpeedMultiplier) * 100}%.`,
          'The cooldown starts when the armor is used up or the overload ends.'
        ]
      }
    ],
    suggestedSpecialAbilities: [
      SpecialAbilityId.SHIELD_GENERATOR,
      SpecialAbilityId.PARTICLE_ACCELERATOR,
      SpecialAbilityId.COIL_OVERCHARGE
    ],
    isHighlighted: true
  }
};

export const SPACESHIP_CATALOG: readonly SpaceshipDefinition[] = Object.entries(SPACESHIP_DESCRIPTIONS)
  .map(
    ([
      key,
      {
        name,
        description,
        difficultyLevel,
        passiveAbility,
        abilities: abilityDescriptions,
        suggestedSpecialAbilities,
        isHighlighted
      }
    ]) => {
      const abilityClass = key as AbilityClass;
      const profile = abilityProfiles[abilityClass];

      return {
        id: abilityClass,
        name: name,
        description,
        speedLevel: profile.speedLevel,
        difficultyLevel,
        startingKnowledge: profile.startingKnowledge,
        passiveAbility,
        abilities: (['q', 'w', 'e'] as const).map<SpaceshipAbilityInfo>((key, idx) => ({
          type: profile[key].type,
          keyName: ('ability' + (idx + 1)) as keyof PlayerControlsSettings,
          name: profile[key].name,
          shortDescription: abilityDescriptions[idx].shortDescription,
          selectionHighlights: abilityDescriptions[idx].selectionHighlights,
          longDescription: abilityDescriptions[idx].longDescription,
          cooldown: profile[key].cooldown,
          isHoldable: profile[key].isHoldable
        })),
        suggestedSpecialAbilities: [...suggestedSpecialAbilities].sort(orderSpecialAbilities),
        shape: spaceshipAbilityClassShipShapeMap[abilityClass],
        isHighlighted
      };
    }
  )
  .sort((s1, s2) => s1.difficultyLevel - s2.difficultyLevel);

export const SPACESHIP_GRID_COLUMNS = 5;
export const SPACESHIP_GRID_ROWS = 2;

export function getSpaceshipDefinition(id?: string | null): SpaceshipDefinition {
  return SPACESHIP_CATALOG.find(spaceship => spaceship.id === id) ?? SPACESHIP_CATALOG[0];
}

function orderSpecialAbilities(s1: SpecialAbilityId, s2: SpecialAbilityId): number {
  const i1 = SPECIAL_ABILITY_ORDER.indexOf(s1);
  const i2 = SPECIAL_ABILITY_ORDER.indexOf(s2);
  return i1 - i2;
}
