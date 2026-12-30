import type { ControlsSettings, PlayerControlsSettings, Settings } from 'spaceship-survival-3/context';
import { loadColor } from 'spaceship-survival-3/localstorage';
import type { PlayerLoadoutConfig } from '../core';
import { GAME_WIDTH } from '../game-size';
import { between, boundingRadius, choose } from '../utils';
import { AbilityClass, abilityProfiles, getAvailableSpecialAbilities } from './abilities';
import type { Spaceship, SpaceshipAbility, SpaceshipData } from './spaceship';
import { spaceshipGlobalConstants } from './spaceship-global-constants';
import { CRAFTSMEN_WING_SLOTS, spaceshipAbilityClassShipShapeMap } from './spaceship-hitbox';
import { SpecialAbilityId, specialAbilityProfiles } from './special-abilities';

const speedLevelMap: Record<number, number> = {
  1: 160,
  2: 175,
  3: 190,
  4: 205,
  5: 220
};

const initialAbilityStats: Omit<SpaceshipAbility, 'key'> = {
  cooldownTimer: 0,
  activeTimer: 0,
  isPressed: false
};

export function createSpaceships(
  config: PlayerLoadoutConfig,
  settings: Settings,
  cooldownMultiplier: number
): Spaceship[] {
  const spaceships: Spaceship[] = [];
  const loadouts = getLoadouts(config);

  for (let index = 0; index < config.players; index++) {
    const { abilityClass, specialAbilityId } = loadouts[index];

    const x = (GAME_WIDTH / (config.players + 1)) * (index + 1);
    const color = loadColor(index === 1);
    const abilityClassProfile = abilityProfiles[abilityClass];
    const controls = settings.controls[('player' + (index + 1)) as keyof ControlsSettings] as PlayerControlsSettings;

    spaceships.push({
      index,
      alive: true,
      x,
      y: spaceshipGlobalConstants.defaultY,
      speed: speedLevelMap[abilityClassProfile.speedLevel],
      velocity: 0,
      velocityHorizontal: 0,
      cargo: initCargo(abilityClass),
      effects: [],
      abilities: {
        profile: abilityProfiles[abilityClass],
        special: specialAbilityId,
        specialProfile: specialAbilityId ? specialAbilityProfiles[specialAbilityId] : null,
        q: {
          ...initialAbilityStats,
          key: controls.ability1
        },
        w: {
          ...initialAbilityStats,
          key: controls.ability2
        },
        e: {
          ...initialAbilityStats,
          key: controls.ability3,
          cooldownTimer: abilityClassProfile.e.cooldown * cooldownMultiplier
        },
        r: {
          ...initialAbilityStats,
          key: controls.specialAbility,
          activeTimer: specialAbilityId ? (specialAbilityProfiles[specialAbilityId].cooldown ? 0 : Infinity) : 0
        }
      },
      controls: {
        left: false,
        right: false,
        leftKeyCode: controls.moveLeft,
        rightKeyCode: controls.moveRight,
        upKeyCode: controls.moveUp,
        downKeyCode: controls.moveDown
      },
      color,
      shape: spaceshipAbilityClassShipShapeMap[abilityClass],
      hitboxBoundingRadius: boundingRadius(spaceshipAbilityClassShipShapeMap[abilityClass].hitbox),
      asteroidKnowledge: abilityProfiles[abilityClass].startingKnowledge ?? 0,
      data: initSpaceshipData(abilityClass)
    });
  }

  return spaceships;
}

interface SpaceshipLoadout {
  abilityClass: AbilityClass;
  specialAbilityId: SpecialAbilityId | null;
}

function getLoadouts(config: PlayerLoadoutConfig): Array<SpaceshipLoadout> {
  const loadouts: SpaceshipLoadout[] = [];

  if (config.isQuickPlay) {
    const availableSpecialAbilities = getAvailableSpecialAbilities(config);

    loadouts.push(
      ...Array.from({ length: config.players }).map(() => {
        const abilityClass = choose(Object.values(AbilityClass));

        return {
          abilityClass,
          specialAbilityId: abilityProfiles[abilityClass].startsWithoutSpecialAbility
            ? null
            : choose(availableSpecialAbilities)
        };
      })
    );

    const availableSpecialAbilities2 = availableSpecialAbilities.filter(
      ability => ability !== SpecialAbilityId.ROCKET_SUPPORT
    );
    let loadoutsWithRocketSupport: SpaceshipLoadout[];
    while (
      (loadoutsWithRocketSupport = loadouts.filter(
        loadout => loadout.specialAbilityId === SpecialAbilityId.ROCKET_SUPPORT
      )).length > 1
    ) {
      const shipIndex = between(0, loadoutsWithRocketSupport.length, { includeMax: false });
      loadoutsWithRocketSupport[shipIndex].specialAbilityId = choose(availableSpecialAbilities2);
    }

    return loadouts;
  }

  return Array.from({ length: config.players }).map((_, index) => ({
    abilityClass: config.abilityClasses[index],
    specialAbilityId: abilityProfiles[config.abilityClasses[index]].startsWithoutSpecialAbility
      ? null
      : config.specialAbilityIds[index]
  }));
}

function initCargo(abilityClass: AbilityClass): Spaceship['cargo'] {
  const biomass =
    abilityClass === AbilityClass.BIOGENESIS ? spaceshipGlobalConstants.biomassGeneration.startingAmount : 0;

  return {
    platinum: 0,
    biomass
  };
}

function initSpaceshipData(abilityClass: AbilityClass): SpaceshipData | undefined {
  if (abilityClass === AbilityClass.CRAFTSMEN) {
    return {
      wings: {
        count: CRAFTSMEN_WING_SLOTS.length,
        scavengeProgress: 0,
        returning: []
      }
    };
  }

  return undefined;
}
