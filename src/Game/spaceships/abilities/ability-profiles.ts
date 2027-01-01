import { createCentralPush } from 'spaceship-survival-3/Game/asteroids';
import { type GameState, InterruptionType, startInterruption } from 'spaceship-survival-3/Game/core';
import {
  type BioJelly,
  type CelluloseShield,
  ChemicalCloud,
  entityGlobalConstants,
  EntityType,
  findNearestMinerDrone,
  type Laser,
  type MinerDrone,
  type ParticleBeam,
  type PlasmaJet,
  type Rocket,
  RocketVariant,
  type ScienceProbe,
  spawnEntity
} from 'spaceship-survival-3/Game/entities';
import { countCelluloseShields } from 'spaceship-survival-3/Game/entities/cellulose-shield/cellulose-shield-utils';
import { explode } from 'spaceship-survival-3/Game/visual-effects';
import { ejectWing } from '../class-specific';
import type { Spaceship } from '../spaceship';
import { holdableAbilityPreset } from '../spaceship-ability-presets';
import { SpaceshipAbilityType } from '../spaceship-ability-type';
import { findEffect, SpaceshipEffectType, startEffect } from '../spaceship-effects';
import type { AbilityClassProfile } from './abilities';
import { AbilityClass } from './ability-class';
import { abilityGlobalConstants } from './ability-global-constants';

export const abilityProfiles: Record<AbilityClass, AbilityClassProfile> = {
  [AbilityClass.DESTROYER]: {
    abilityClass: AbilityClass.DESTROYER,
    speedLevel: 3,
    q: {
      name: 'Rocket',
      type: SpaceshipAbilityType.EQUIPMENT,
      cooldown: 0.5,
      charges: {
        max: 3,
        cooldown: 6
      },
      callback: (spaceship: Spaceship, state: GameState) => {
        const constants = abilityGlobalConstants[AbilityClass.DESTROYER].q;

        spawnEntity<Rocket>(
          {
            type: EntityType.ROCKET,
            x: spaceship.x - constants.sideXOffset,
            y: spaceship.y + constants.launchYOffset,
            speed: constants.rocketSpeed,
            variant: RocketVariant.NORMAL
          },
          state
        );
      }
    },
    w: {
      name: 'Emergency Ammo',
      type: SpaceshipAbilityType.EQUIPMENT,
      cooldown: 17.5,
      callback: (spaceship: Spaceship) => {
        spaceship.abilities.q.cooldownTimer = 0;
      },
      isDisabled: (spaceship: Spaceship) => {
        return spaceship.abilities.q.cooldownTimer === 0;
      }
    },
    e: {
      name: 'Focused Laser',
      type: SpaceshipAbilityType.EQUIPMENT,
      cooldown: 18,
      activeTime: abilityGlobalConstants[AbilityClass.DESTROYER].e.duration,
      callback: (spaceship: Spaceship, state: GameState) => {
        const constants = abilityGlobalConstants[AbilityClass.DESTROYER].e;

        spawnEntity<Laser>(
          {
            type: EntityType.LASER,
            topY: 0,
            owner: spaceship,
            width: constants.laserWidth,
            totalTime: constants.duration,
            timeLeft: constants.duration
          },
          state
        );
      }
    }
  },
  [AbilityClass.SCIENTIST]: {
    abilityClass: AbilityClass.SCIENTIST,
    speedLevel: 2,
    startingKnowledge: 10,
    q: {
      name: 'Science Probe',
      type: SpaceshipAbilityType.DEVICE,
      cooldown: 6,
      callback: (spaceship: Spaceship, state: GameState) => {
        const { flySpeed } = entityGlobalConstants.scienceProbe;
        const owner = spaceship.alive ? spaceship : spaceship.host!;

        spawnEntity<ScienceProbe>(
          {
            type: EntityType.SCIENCE_PROBE,
            owner,
            phase: 'flying',
            x: spaceship.x,
            y: spaceship.y - abilityGlobalConstants[AbilityClass.SCIENTIST].q.noseOffset,
            currentSpeed: flySpeed,
            targetSpeed: flySpeed,
            direction: [0, -1],
            flightTime: 0,
            attach: [0, 0],
            analysisTime: 0,
            analysisFreezeTime: 0,
            lostTime: 0
          },
          state
        );
      }
    },
    w: {
      name: 'Neutralizer Chemicals',
      type: SpaceshipAbilityType.EQUIPMENT,
      cooldown: 20,
      callback: (spaceship: Spaceship, state: GameState) => {
        const { chemicalColors, duration } = abilityGlobalConstants[AbilityClass.SCIENTIST].w;

        spawnEntity<ChemicalCloud>(
          {
            type: EntityType.CHEMICAL_CLOUD,
            owner: spaceship,
            colors: chemicalColors,
            age: 0,
            duration,
            unreleased: 0,
            puffs: [],
            tickAsteroidInside: asteroid => {
              if (asteroid.disabled) {
                return;
              }

              asteroid.disabled = true;

              delete asteroid.data.activity;
              delete asteroid.data.iceShardBreakOffTimer;
            }
          },
          state
        );
      }
    },
    e: {
      name: 'Plasma Jet',
      type: SpaceshipAbilityType.EQUIPMENT,
      cooldown:
        abilityGlobalConstants[AbilityClass.SCIENTIST].e.maxDuration *
        abilityGlobalConstants[AbilityClass.SCIENTIST].e.cooldownMultiplier,
      activeTime: abilityGlobalConstants[AbilityClass.SCIENTIST].e.maxDuration,
      callback: (spaceship: Spaceship, state: GameState) => {
        spawnEntity<PlasmaJet>(
          {
            type: EntityType.PLASMA_JET,
            owner: spaceship,
            isActivated: true,
            usedTime: 0,
            intensity: 0,
            affected: []
          },
          state
        );
      },
      reactivateCallback: (spaceship: Spaceship, state: GameState) => {
        const plasmaJet = state.entities.find(
          e => e.active && e.type === EntityType.PLASMA_JET && e.owner === spaceship
        ) as PlasmaJet;
        if (!plasmaJet) {
          throw new Error('Cannot find PlasmaJet to cancel.');
        }

        plasmaJet.isActivated = false;
        spaceship.abilities.e.cooldownTimer =
          plasmaJet.usedTime *
          abilityGlobalConstants[AbilityClass.SCIENTIST].e.cooldownMultiplier *
          state.cooldownMultiplier;
      }
    }
  },
  [AbilityClass.MINER]: {
    abilityClass: AbilityClass.MINER,
    speedLevel: 1,
    q: {
      name: 'Miner Drone',
      type: SpaceshipAbilityType.DEVICE,
      cooldown: 3.5,
      callback: (spaceship: Spaceship, state: GameState) => {
        const constants = abilityGlobalConstants[AbilityClass.MINER].q;

        spawnEntity<MinerDrone>(
          {
            type: EntityType.MINER_DRONE,
            x: spaceship.x,
            y: spaceship.y - constants.droneYOffset,
            r: constants.droneRadius,
            age: 0,
            teethAngle: 0,
            teethSpeed: 0,
            durability: constants.droneDurability,
            isCharged: true,
            isDrilling: false,
            timeSinceLastDrill: Infinity,
            drillTargets: [],
            drilledBefore: new WeakSet()
          },
          state
        );
      }
    },
    w: {
      name: 'Particle Beam',
      type: SpaceshipAbilityType.DEVICE,
      cooldown: 12,
      callback: (spaceship: Spaceship, state: GameState) => {
        const initiators: Array<{ x: number; y: number }> = state.entities.filter(
          e => e.active && e.type === EntityType.MINER_DRONE && e.isCharged
        ) as MinerDrone[];
        if (spaceship.alive) {
          initiators.push(spaceship);
        }

        const sideAngle = abilityGlobalConstants[AbilityClass.MINER].w.particleBeamSideAngle;

        for (const initiator of initiators) {
          for (let angle = -sideAngle; angle <= sideAngle; angle += sideAngle) {
            spawnEntity<ParticleBeam>(
              {
                type: EntityType.PARTICLE_BEAM,
                x: initiator.x,
                y: initiator.y,
                originX: initiator.x,
                originY: initiator.y,
                angle,
                age: 0,
                stoppedFor: null,
                cut: new WeakSet(),
                sparks: []
              },
              state
            );
          }

          if ('isCharged' in initiator) {
            initiator.isCharged = false;
          }
        }
      },
      isDisabled: (spaceship: Spaceship, state: GameState) =>
        !spaceship.alive && !state.entities.some(e => e.active && e.type === EntityType.MINER_DRONE && e.isCharged)
    },
    e: {
      name: 'Drill Mode Switch',
      type: SpaceshipAbilityType.DEVICE,
      cooldown: 1,
      callback: (spaceship: Spaceship, state: GameState) => {
        findNearestMinerDrone(spaceship.alive ? spaceship : spaceship.host!, state)!.isDrilling = true;
      },
      isDisabled: (spaceship: Spaceship, state: GameState) =>
        !findNearestMinerDrone(spaceship.alive ? spaceship : spaceship.host!, state)
    }
  },
  [AbilityClass.BIOGENESIS]: {
    abilityClass: AbilityClass.BIOGENESIS,
    speedLevel: 2,
    startingKnowledge: 30,
    q: {
      name: 'Biomass Rocket',
      type: SpaceshipAbilityType.DEVICE,
      cooldown: 0.5,
      callback: (spaceship: Spaceship, state: GameState) => {
        const constants = abilityGlobalConstants[AbilityClass.BIOGENESIS].q;

        spaceship.cargo.biomass -= abilityGlobalConstants[AbilityClass.BIOGENESIS].q.biomassCost;

        spawnEntity<Rocket>(
          {
            type: EntityType.ROCKET,
            x: spaceship.x,
            y: spaceship.y + constants.launchYOffset,
            speed: constants.rocketSpeed,
            variant: RocketVariant.BIOMASS
          },
          state
        );
      },
      isDisabled: (spaceship: Spaceship) =>
        spaceship.cargo.biomass < abilityGlobalConstants[AbilityClass.BIOGENESIS].q.biomassCost
    },
    w: {
      name: 'Cellulose Shield',
      type: SpaceshipAbilityType.DEVICE,
      cooldown: 0.5,
      callback: (spaceship: Spaceship, state: GameState) => {
        const { biomassCost, supportingRange } = abilityGlobalConstants[AbilityClass.BIOGENESIS].w;

        spaceship.cargo.biomass -= biomassCost;

        const caster = spaceship.alive ? spaceship : spaceship.host!;
        let owner = spaceship;
        for (const other of state.players) {
          if (
            !other.alive ||
            other === spaceship ||
            (spaceship.x - other.x) ** 2 + (spaceship.y - other.y) ** 2 > supportingRange ** 2
          ) {
            continue;
          }

          if (
            countCelluloseShields(other, state) < countCelluloseShields(owner, state) &&
            (owner === spaceship ||
              (spaceship.x - other.x) ** 2 + (spaceship.y - other.y) ** 2 <
                (spaceship.x - owner.x) ** 2 + (spaceship.y - owner.y) ** 2)
          ) {
            owner = other;
          }
        }

        spawnEntity<CelluloseShield>(
          {
            type: EntityType.CELLULOSE_SHIELD,
            owner,
            age: 0,
            distance: entityGlobalConstants.celluloseShield.initialDistance,
            x: caster.x
          },
          state
        );
      },
      isDisabled: (spaceship: Spaceship) =>
        spaceship.cargo.biomass < abilityGlobalConstants[AbilityClass.BIOGENESIS].w.biomassCost
    },
    e: {
      name: 'Bio-Jelly',
      type: SpaceshipAbilityType.EQUIPMENT,
      cooldown: 0.5,
      callback: (spaceship: Spaceship, state: GameState) => {
        const { startingRadius, startingYInset } = entityGlobalConstants.bioJelly;
        const area = Math.PI * startingRadius ** 2;

        spaceship.cargo.biomass -= abilityGlobalConstants[AbilityClass.BIOGENESIS].e.biomassCost;

        spawnEntity<BioJelly>(
          {
            type: EntityType.BIO_JELLY,
            x: spaceship.x,
            y: spaceship.y - startingRadius + startingYInset,
            age: 0,
            area,
            shownArea: area,
            caught: new Set()
          },
          state
        );
      },
      isDisabled: (spaceship: Spaceship) =>
        spaceship.cargo.biomass < abilityGlobalConstants[AbilityClass.BIOGENESIS].e.biomassCost
    }
  },
  [AbilityClass.CRAFTSMEN]: {
    abilityClass: AbilityClass.CRAFTSMEN,
    speedLevel: 4,
    startsWithoutSpecialAbility: true,
    specialAbilityCooldownMultiplier: abilityGlobalConstants[AbilityClass.CRAFTSMEN].specialAbilityCooldownMultiplier,
    q: {
      name: 'Eject Parts',
      type: SpaceshipAbilityType.EQUIPMENT,
      cooldown: 0.5,
      callback: (spaceship: Spaceship, state: GameState) => {
        ejectWing(spaceship, state);
      },
      isDisabled: (spaceship: Spaceship) => !spaceship.data?.wings || spaceship.data.wings.count <= 0
    },
    w: {
      name: 'Scavenge',
      type: SpaceshipAbilityType.EQUIPMENT,
      cooldown: 16,
      activeTime: abilityGlobalConstants[AbilityClass.CRAFTSMEN].w.duration,
      callback: (spaceship: Spaceship) => {
        startEffect(spaceship, SpaceshipEffectType.SCAVENGE, abilityGlobalConstants[AbilityClass.CRAFTSMEN].w.duration);
      }
    },
    e: {
      name: 'Crafting',
      type: SpaceshipAbilityType.EQUIPMENT,
      cooldown: 20,
      callback: (spaceship: Spaceship, state: GameState) => {
        startInterruption(state, { type: InterruptionType.CRAFTING, player: spaceship, cursor: null });
      }
    }
  },
  [AbilityClass.CRUISER]: {
    abilityClass: AbilityClass.CRUISER,
    speedLevel: 5,
    q: {
      name: 'Engine Boost',
      type: SpaceshipAbilityType.EQUIPMENT,
      cooldown: 10,
      activeTime: abilityGlobalConstants[AbilityClass.CRUISER].q.boostDuration,
      callback: (spaceship: Spaceship, state: GameState) => {
        const { boostDuration, explosionSize, explosionColor, explosionPower, explosionDestroyRadius } =
          abilityGlobalConstants[AbilityClass.CRUISER].q;

        startEffect(spaceship, SpaceshipEffectType.ENGINE_BOOST, boostDuration);

        const y = spaceship.y + 16;
        explode(state, spaceship.x, y, explosionSize, explosionColor);
        createCentralPush(spaceship.x, y, state, explosionSize, explosionPower, 0.25, explosionDestroyRadius);
      },
      isDisabled: (spaceship: Spaceship) => Boolean(findEffect(spaceship, SpaceshipEffectType.OVERLOADED_ENGINES))
    },
    w: {
      name: 'Cruising',
      type: SpaceshipAbilityType.EQUIPMENT,
      ...holdableAbilityPreset,
      triggeredCooldown: abilityGlobalConstants[AbilityClass.CRUISER].w.teleportCooldown,
      callback: () => {},
      isDisabled: (spaceship: Spaceship) => Boolean(findEffect(spaceship, SpaceshipEffectType.OVERLOADED_ENGINES))
    },
    e: {
      name: 'Armor Overload',
      type: SpaceshipAbilityType.EQUIPMENT,
      cooldown: 10,
      activeTime: abilityGlobalConstants[AbilityClass.CRUISER].e.armorDuration,
      callback: (spaceship: Spaceship) => {
        startEffect(
          spaceship,
          SpaceshipEffectType.ARMOR_OVERLOAD,
          abilityGlobalConstants[AbilityClass.CRUISER].e.armorDuration
        );
      }
    }
  }
};
