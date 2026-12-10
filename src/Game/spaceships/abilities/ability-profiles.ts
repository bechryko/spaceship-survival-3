import { Asteroid } from 'spaceship-survival-3/Game/asteroids';
import { GameState } from 'spaceship-survival-3/Game/core';
import {
  entityGlobalConstants,
  EntityType,
  Laser,
  PlasmaJet,
  Rocket,
  ScienceProbe,
  Shockwave,
  spawnEntity
} from 'spaceship-survival-3/Game/entities';
import { GAME_HEIGHT, GAME_WIDTH } from 'spaceship-survival-3/Game/game-size';
import { Spaceship } from '../spaceship';
import { SpaceshipAbilityType } from '../spaceship-ability-type';
import { AbilityClassProfile } from './abilities';
import { AbilityClass } from './ability-class';
import { abilityGlobalConstants } from './ability-global-constants';

export const abilityProfiles: Record<AbilityClass, AbilityClassProfile> = {
  [AbilityClass.DESTROYER]: {
    abilityClass: AbilityClass.DESTROYER,
    speedLevel: 3,
    q: {
      name: 'Rocket',
      type: SpaceshipAbilityType.EQUIPMENT,
      cooldown: 5.5,
      callback: (spaceship: Spaceship, state: GameState) => {
        const constants = abilityGlobalConstants[AbilityClass.DESTROYER].q;

        spawnEntity<Rocket>(
          {
            type: EntityType.ROCKET,
            x: spaceship.x - constants.sideXOffset,
            y: spaceship.y + constants.launchYOffset,
            speed: constants.rocketSpeed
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
      name: 'Shockwave',
      type: SpaceshipAbilityType.EQUIPMENT,
      cooldown: 12,
      callback: (spaceship: Spaceship, state: GameState) => {
        const speedMultiplier = abilityGlobalConstants[AbilityClass.SCIENTIST].w.shockwaveSlow;

        spawnEntity<Shockwave>(
          {
            type: EntityType.SHOCKWAVE,
            x: spaceship.x,
            y: spaceship.y,
            speed: abilityGlobalConstants[AbilityClass.SCIENTIST].w.shockwaveSpeed,
            radius: 0,
            maxRadius: Math.max(GAME_WIDTH, GAME_HEIGHT),
            affected: new WeakSet(),
            look: 'normal',
            contactCallback: (_: Shockwave, asteroid: Asteroid) => {
              asteroid.velocity *= speedMultiplier;
              asteroid.velocityHorizontal *= speedMultiplier;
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
  }
};
