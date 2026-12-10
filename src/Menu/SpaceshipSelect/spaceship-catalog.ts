import { PlayerControlsSettings } from 'spaceship-survival-3/context';
import { entityGlobalConstants } from 'spaceship-survival-3/Game/entities';
import {
  AbilityClass,
  SpaceshipAbilityType,
  SpaceshipShape,
  SpecialAbilityId,
  abilityGlobalConstants,
  abilityProfiles,
  spaceshipAbilityClassShipShapeMap,
  spaceshipGlobalConstants
} from 'spaceship-survival-3/Game/spaceships';

export interface SpaceshipDefinition {
  id: AbilityClass;
  name: string;
  description: string;
  speedLevel: number;
  difficultyLevel: number;
  abilities: readonly SpaceshipAbilityInfo[];
  suggestedSpecialAbilities: string[];
  shape: SpaceshipShape;
}

export interface SpaceshipAbilityInfo {
  type: SpaceshipAbilityType;
  keyName: keyof PlayerControlsSettings;
  name: string;
  shortDescription: string;
  longDescription: string[];
  cooldown: number;
}

const SPACESHIP_DESCRIPTIONS: Record<
  AbilityClass,
  {
    name: string;
    description: string;
    difficultyLevel: number;
    abilities: Array<{
      shortDescription: string;
      longDescription: string[];
    }>;
    suggestedSpecialAbilities: string[];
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
    suggestedSpecialAbilities: [SpecialAbilityId.BOMB, SpecialAbilityId.SHIELD_GENERATOR]
  },
  [AbilityClass.SCIENTIST]: {
    name: 'Scientist Ship',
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
        shortDescription: `Creates a shockwave to slow down all asteroids on the screen to ${abilityGlobalConstants[AbilityClass.SCIENTIST].w.shockwaveSlow * 100}% of their current speed.`,
        longDescription: [
          `Sends out a shockwave to slow down all asteroids on the screen to ${abilityGlobalConstants[AbilityClass.SCIENTIST].w.shockwaveSlow * 100}% of their current speed. This includes vertical and horizontal velocity as well.`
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
  }
};

export const SPACESHIP_CATALOG: readonly SpaceshipDefinition[] = Object.entries(SPACESHIP_DESCRIPTIONS).map(
  ([key, { name, description, difficultyLevel, abilities: abilityDescriptions, suggestedSpecialAbilities }]) => {
    const abilityClass = key as AbilityClass;

    return {
      id: abilityClass,
      name: name,
      description,
      speedLevel: abilityProfiles[abilityClass].speedLevel,
      difficultyLevel,
      abilities: (['q', 'w', 'e'] as const).map((key, idx) => ({
        type: abilityProfiles[abilityClass][key].type,
        keyName: ('ability' + (idx + 1)) as keyof PlayerControlsSettings,
        name: abilityProfiles[abilityClass][key].name,
        shortDescription: abilityDescriptions[idx].shortDescription,
        longDescription: abilityDescriptions[idx].longDescription,
        cooldown: abilityProfiles[abilityClass][key].cooldown
      })),
      suggestedSpecialAbilities,
      shape: spaceshipAbilityClassShipShapeMap[abilityClass]
    };
  }
);

export const SPACESHIP_GRID_COLUMNS = 5;
export const SPACESHIP_GRID_ROWS = 2;

export function getSpaceshipDefinition(id?: string | null): SpaceshipDefinition {
  return SPACESHIP_CATALOG.find(spaceship => spaceship.id === id) ?? SPACESHIP_CATALOG[0];
}
