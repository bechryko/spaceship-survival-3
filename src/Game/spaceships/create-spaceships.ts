import { ControlsSettings, PlayerControlsSettings, Settings } from 'spaceship-survival-3/context';
import { loadColor } from 'spaceship-survival-3/localstorage';
import { PlayerLoadoutConfig } from '../core';
import { GAME_HEIGHT, GAME_WIDTH } from '../game-size';
import { between, choose } from '../utils';
import {
  abilities,
  AbilityAlmanac,
  AbilityClass,
  SpaceshipAbility,
  specialAbilities,
  SpecialAbilityAlmanac,
  SpecialAbilityName,
  SpeedAlmanac
} from './abilities';
import { Spaceship } from './spaceship';
import { SpaceshipEffect, SpaceshipEffectType } from './spaceship-effects';
import { spaceshipAbilityClassShipShapeMap } from './spaceship-hitbox';

const initialAbilityStats: Omit<SpaceshipAbility, 'key'> = {
  cooldownTimer: 0,
  activeTimer: 0,
  reactivatable: false
};

export function createSpaceships(config: PlayerLoadoutConfig, settings: Settings): Spaceship[] {
  const spaceships: Spaceship[] = [];
  const loadouts = getLoadouts(config);

  for (let index = 0; index < config.players; index++) {
    const { abilityClass, specialAbilityId } = loadouts[index];

    const x = (GAME_WIDTH / (config.players + 1)) * (index + 1);
    const color = loadColor(index === 1);
    const almanacEntry = AbilityAlmanac[abilityClass];
    const controls = settings.controls[('player' + (index + 1)) as keyof ControlsSettings] as PlayerControlsSettings;

    spaceships.push({
      index,
      alive: true,
      x,
      y: GAME_HEIGHT - 70,
      speed: SpeedAlmanac[almanacEntry.speedLevel],
      effects: getInitialEffects(specialAbilityId),
      abilities: {
        profile: abilities[abilityClass],
        special: specialAbilityId,
        specialProfile: specialAbilityId ? specialAbilities[specialAbilityId] : null,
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
          cooldownTimer: almanacEntry.e.cooldown
        },
        r: {
          ...initialAbilityStats,
          key: controls.specialAbility,
          activeTimer: specialAbilityId ? (SpecialAbilityAlmanac[specialAbilityId].cooldown ? 0 : Infinity) : 0
        }
      },
      controls: {
        left: false,
        right: false,
        leftKeyCode: controls.moveLeft,
        rightKeyCode: controls.moveRight
      },
      color,
      shape: spaceshipAbilityClassShipShapeMap[abilityClass],
      asteroidKnowledge: 0
    });
  }

  return spaceships;
}

interface SpaceshipLoadout {
  abilityClass: AbilityClass;
  specialAbilityId: SpecialAbilityName | null;
}

function getLoadouts(config: PlayerLoadoutConfig): Array<SpaceshipLoadout> {
  const loadouts: SpaceshipLoadout[] = [];

  if (config.isQuickPlay) {
    const availableSpecialAbilities = Object.values(SpecialAbilityName).filter(
      specialAbility => config.players > 1 || !SpecialAbilityAlmanac[specialAbility].isMultiplayerOnly
    );

    loadouts.push(
      ...Array.from({ length: config.players }).map(() => ({
        abilityClass: choose(Object.values(AbilityClass)),
        specialAbilityId: choose(availableSpecialAbilities)
      }))
    );

    const availableSpecialAbilities2 = availableSpecialAbilities.filter(
      ability => ability !== SpecialAbilityName.ROCKET_SUPPORT
    );
    let loadoutsWithRocketSupport: SpaceshipLoadout[];
    while (
      (loadoutsWithRocketSupport = loadouts.filter(
        loadout => loadout.specialAbilityId === SpecialAbilityName.ROCKET_SUPPORT
      )).length > 1
    ) {
      const shipIndex = between(0, loadoutsWithRocketSupport.length, { includeMax: false });
      loadoutsWithRocketSupport[shipIndex].specialAbilityId = choose(availableSpecialAbilities2);
    }

    return loadouts;
  }

  return Array.from({ length: config.players }).map((_, index) => ({
    abilityClass: config.abilityClasses[index],
    specialAbilityId: config.specialAbilityNames[index]
  }));
}

function getInitialEffects(specialAbility: SpecialAbilityName | null): SpaceshipEffect[] {
  const effects: SpaceshipEffect[] = [];

  if (specialAbility === SpecialAbilityName.STRONGER_ENGINES) {
    effects.push({
      type: SpaceshipEffectType.STRONGER_ENGINES,
      age: 0,
      duration: Infinity
    });
  }

  return effects;
}
