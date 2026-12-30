import {
  Asteroid,
  asteroidGlobalConstants,
  AsteroidType,
  pushAsteroid,
  transformAsteroid
} from 'spaceship-survival-3/Game/asteroids';
import { GameState } from 'spaceship-survival-3/Game/core';
import {
  AsteroidScanner,
  Bomb,
  CaptureNet,
  detonateBomb,
  entityGlobalConstants,
  EntityType,
  MinerDrone,
  ParticleBeam,
  Rocket,
  RocketVariant,
  ShieldTunnel,
  Shockwave,
  spawnEntity
} from 'spaceship-survival-3/Game/entities';
import { GAME_HEIGHT, GAME_WIDTH } from 'spaceship-survival-3/Game/game-size';
import {
  between,
  choose,
  clamp,
  forEachAbility,
  getRegularPolygon,
  isOffScreen,
  randomAngle
} from 'spaceship-survival-3/Game/utils';
import {
  createVisualEffect,
  type RadioSignal,
  type Rebuild,
  type Shout,
  visualEffectGlobalConstants,
  VisualEffectType
} from 'spaceship-survival-3/Game/visual-effects';
import { Spaceship } from '../spaceship';
import { passiveAbilityPreset } from '../spaceship-ability-presets';
import { SpaceshipAbilityType } from '../spaceship-ability-type';
import { SpaceshipEffectType, startEffect } from '../spaceship-effects';
import { getAbilityCooldown } from '../spaceship-cooldowns';
import { SpecialAbilityProfile } from './special-abilities';
import { specialAbilityGlobalConstants } from './special-ability-global-constants';
import { SpecialAbilityId } from './special-ability-id';

const ROCKET_SUPPORT_MARGIN_X = 0.05;
const SHIELD_TUNNEL_X_MARGIN = 35;
const CHRISTMAS_BULB_HUES = [0, 130, 215, 45, 285, 330];

export const specialAbilityProfiles: Record<SpecialAbilityId, SpecialAbilityProfile> = {
  [SpecialAbilityId.BOMB]: {
    name: 'Bomb',
    type: SpaceshipAbilityType.DEVICE,
    cooldown: 30,
    activeTime: specialAbilityGlobalConstants[SpecialAbilityId.BOMB].explosionDelay,
    callback: (spaceship: Spaceship, state: GameState) => {
      const constants = specialAbilityGlobalConstants[SpecialAbilityId.BOMB];

      spawnEntity<Bomb>(
        {
          type: EntityType.BOMB,
          x: spaceship.x,
          y: spaceship.y - constants.spawnYOffset,
          r: constants.radius,
          age: 0,
          explosionTime: constants.explosionDelay,
          owner: spaceship
        },
        state
      );
    },
    reactivateCallback: (spaceship: Spaceship, state: GameState) => {
      const existingBomb = state.entities.find(e => e.active && e.type === EntityType.BOMB && e.owner === spaceship);
      if (!existingBomb) {
        throw new Error('Cannot find Bomb to detonate.');
      }

      detonateBomb(state, existingBomb as Bomb);
    }
  },
  [SpecialAbilityId.SHIELD_GENERATOR]: {
    name: 'Shield Generator',
    type: SpaceshipAbilityType.DEVICE,
    cooldown: 25,
    activeTime: specialAbilityGlobalConstants[SpecialAbilityId.SHIELD_GENERATOR].duration,
    callback: (spaceship: Spaceship) => {
      const owner = spaceship.alive ? spaceship : spaceship.host!;

      startEffect(
        owner,
        SpaceshipEffectType.SHIELD,
        specialAbilityGlobalConstants[SpecialAbilityId.SHIELD_GENERATOR].duration
      );
    }
  },
  [SpecialAbilityId.URGENT_ORDERS]: {
    name: 'Urgent Orders',
    type: SpaceshipAbilityType.DEVICE,
    cooldown: 30,
    callback: (spaceship: Spaceship, state: GameState) => {
      const owner = spaceship.alive ? spaceship : spaceship.host!;

      forEachAbility(a => {
        owner.abilities[a].cooldownTimer *=
          specialAbilityGlobalConstants[SpecialAbilityId.URGENT_ORDERS].cooldownMultiplier;
      }, owner !== spaceship);

      createVisualEffect<Shout>(
        {
          type: VisualEffectType.SHOUT,
          duration: visualEffectGlobalConstants.shout.duration,
          owner
        },
        state
      );
    },
    isDisabled: (spaceship: Spaceship) => {
      let isDisabled = true;

      forEachAbility(a => {
        if (spaceship.abilities[a].cooldownTimer > 0) {
          isDisabled = false;
        }
      });

      return isDisabled;
    }
  },
  [SpecialAbilityId.ROCKET_SUPPORT]: {
    name: 'Rocket Support',
    type: SpaceshipAbilityType.DEVICE,
    cooldown: specialAbilityGlobalConstants[SpecialAbilityId.ROCKET_SUPPORT].cooldown,
    callback: (spaceship: Spaceship, state: GameState) => {
      const { delay, rocketAmount, rocketSpeed, additionalDelayPerRocket } =
        specialAbilityGlobalConstants[SpecialAbilityId.ROCKET_SUPPORT];

      const y = GAME_HEIGHT + rocketSpeed * delay;
      const yOffsetPerRocket = rocketSpeed * additionalDelayPerRocket;

      for (let i = 0; i < rocketAmount; i++) {
        spawnEntity<Rocket>(
          {
            type: EntityType.ROCKET,
            x: between(ROCKET_SUPPORT_MARGIN_X * GAME_WIDTH, (1 - ROCKET_SUPPORT_MARGIN_X) * GAME_WIDTH),
            y: y + yOffsetPerRocket * i,
            speed: rocketSpeed,
            variant: RocketVariant.POWERFUL
          },
          state
        );
      }

      const owner = spaceship.alive ? spaceship : spaceship.host!;

      createVisualEffect<RadioSignal>(
        {
          type: VisualEffectType.RADIO_SIGNAL,
          duration: visualEffectGlobalConstants.radioSignal.duration,
          owner
        },
        state
      );

      for (const player of state.players) {
        if (player === spaceship || player.abilities.special !== SpecialAbilityId.ROCKET_SUPPORT) {
          continue;
        }

        player.abilities.r.cooldownTimer = getAbilityCooldown(
          player,
          player.abilities.r,
          player.abilities.specialProfile!,
          state
        );
      }
    }
  },
  [SpecialAbilityId.REBUILD]: {
    name: 'Rebuild',
    type: SpaceshipAbilityType.DEVICE,
    cooldown: 60,
    callback: (spaceship: Spaceship, state: GameState) => {
      const destroyedPlayer = state.players.find(player => !player.alive)!;

      destroyedPlayer.x = spaceship.x;
      destroyedPlayer.y = spaceship.y;
      destroyedPlayer.alive = true;

      createVisualEffect<Rebuild>(
        {
          type: VisualEffectType.REBUILD,
          duration: visualEffectGlobalConstants.rebuild.duration,
          owner: destroyedPlayer
        },
        state
      );
    },
    isDisabled: (_: Spaceship, state: GameState) => {
      return state.players.every(player => player.alive);
    },
    conditions: {
      isMultiplayerOnly: true
    }
  },
  [SpecialAbilityId.SHIELD_TUNNEL]: {
    name: 'Shield Tunnel',
    type: SpaceshipAbilityType.EQUIPMENT,
    cooldown: 35,
    callback: (_: Spaceship, state: GameState) => {
      const playerXPositions = state.players.map(player => player.x);

      spawnEntity<ShieldTunnel>(
        {
          type: EntityType.SHIELD_TUNNEL,
          x1: Math.min(...playerXPositions) - SHIELD_TUNNEL_X_MARGIN,
          x2: Math.max(...playerXPositions) + SHIELD_TUNNEL_X_MARGIN,
          age: 0,
          duration: specialAbilityGlobalConstants[SpecialAbilityId.SHIELD_TUNNEL].duration
        },
        state
      );
    },
    conditions: {
      isMultiplayerOnly: true
    }
  },
  [SpecialAbilityId.ASTEROID_SCANNER]: {
    name: 'Asteroid Scanner',
    type: SpaceshipAbilityType.DEVICE,
    cooldown: 15,
    activeTime: specialAbilityGlobalConstants[SpecialAbilityId.ASTEROID_SCANNER].duration,
    callback: (spaceship: Spaceship, state: GameState) => {
      const owner = spaceship.alive ? spaceship : spaceship.host!;

      spawnEntity<AsteroidScanner>(
        {
          type: EntityType.ASTEROID_SCANNER,
          owner,
          age: 0,
          duration: specialAbilityGlobalConstants[SpecialAbilityId.ASTEROID_SCANNER].duration,
          scanned: []
        },
        state
      );
    }
  },
  [SpecialAbilityId.PARTICLE_ACCELERATOR]: {
    name: 'Particle Accelerator',
    type: SpaceshipAbilityType.DEVICE,
    cooldown: 10,
    callback: (spaceship: Spaceship, state: GameState) => {
      const initiators: Array<{ x: number; y: number }> = state.entities.filter(
        e => e.active && e.type === EntityType.MINER_DRONE && e.isCharged
      ) as MinerDrone[];
      if (spaceship.alive) {
        initiators.push(spaceship);
      }

      for (const initiator of initiators) {
        spawnEntity<ParticleBeam>(
          {
            type: EntityType.PARTICLE_BEAM,
            x: initiator.x,
            y: initiator.y,
            originX: initiator.x,
            originY: initiator.y,
            angle: 0,
            age: 0,
            stoppedFor: null,
            cut: new WeakSet(),
            sparks: []
          },
          state
        );

        if ('isCharged' in initiator) {
          initiator.isCharged = false;
        }
      }
    },
    isDisabled: (spaceship: Spaceship, state: GameState) =>
      !spaceship.alive && !state.entities.some(e => e.active && e.type === EntityType.MINER_DRONE && e.isCharged)
  },
  [SpecialAbilityId.COIL_OVERCHARGE]: {
    name: 'Coil Overcharge',
    ...passiveAbilityPreset
  },
  [SpecialAbilityId.CAPTURE_NET]: {
    name: 'Capture Net',
    type: SpaceshipAbilityType.EQUIPMENT,
    cooldown: 12,
    activeTime: entityGlobalConstants.captureNet.duration,
    callback: (_: Spaceship, state: GameState) => {
      spawnEntity<CaptureNet>(
        {
          type: EntityType.CAPTURE_NET,
          age: 0,
          held: [],
          impacts: [],
          released: false
        },
        state
      );
    }
  },

  // Christmas gifts
  [SpecialAbilityId.SNOWSTORM]: {
    name: 'Snowstorm',
    type: SpaceshipAbilityType.DEVICE,
    cooldown: Infinity,
    callback: (spaceship: Spaceship, state: GameState) => {
      const { speed, pushForce, pushFalloff } = specialAbilityGlobalConstants[SpecialAbilityId.SNOWSTORM];

      spawnEntity<Shockwave>(
        {
          type: EntityType.SHOCKWAVE,
          x: spaceship.x,
          y: spaceship.y,
          speed,
          radius: 0,
          maxRadius: Math.max(GAME_WIDTH, GAME_HEIGHT),
          seed: Math.random() * 1000,
          affected: new WeakSet(),
          look: 'snowstorm',
          contactCallback: (snowstorm: Shockwave, asteroid: Asteroid) => {
            const dx = asteroid.x - snowstorm.x;
            const dy = asteroid.y - snowstorm.y;
            const angle = Math.hypot(dx, dy) > 1 ? Math.atan2(dy, dx) : randomAngle();
            const strength = 1 - pushFalloff * (snowstorm.radius / snowstorm.maxRadius);

            pushAsteroid(asteroid, state, pushForce * strength, angle);
          }
        },
        state
      );
    },
    conditions: {
      cosmicGiftsMode: true
    }
  },
  [SpecialAbilityId.DEFROST_ROCKET]: {
    name: 'Defrost Rocket',
    type: SpaceshipAbilityType.DEVICE,
    cooldown: Infinity,
    callback: (spaceship: Spaceship, state: GameState) => {
      const { speed, launchYOffset } = specialAbilityGlobalConstants[SpecialAbilityId.DEFROST_ROCKET];

      spawnEntity<Rocket>(
        {
          type: EntityType.ROCKET,
          x: spaceship.x,
          y: spaceship.y + launchYOffset,
          speed,
          variant: RocketVariant.DEFROST
        },
        state
      );
    },
    conditions: {
      cosmicGiftsMode: true
    }
  },
  [SpecialAbilityId.DO_YOU_LIKE_MY_DECORATIONS]: {
    name: 'Do You Like My Decorations?',
    type: SpaceshipAbilityType.DEVICE,
    cooldown: Infinity,
    callback: (_: Spaceship, state: GameState) => {
      for (const asteroid of state.asteroids) {
        if (!asteroid.active || isOffScreen(asteroid) || asteroid.type === AsteroidType.CHRISTMAS_BULB) {
          continue;
        }

        transformAsteroid(asteroid, {
          type: AsteroidType.CHRISTMAS_BULB,
          color: {
            hue: choose(CHRISTMAS_BULB_HUES),
            saturation: 82,
            lightness: clamp(asteroid.color.lightness + 12, 42, 60)
          },
          r: asteroid.r * specialAbilityGlobalConstants[SpecialAbilityId.DO_YOU_LIKE_MY_DECORATIONS].sizeTransform,
          shape: getRegularPolygon(asteroidGlobalConstants.circleAsteroidVertexCount),
          data: {}
        });
      }
    },
    conditions: {
      cosmicGiftsMode: true
    }
  }
};
