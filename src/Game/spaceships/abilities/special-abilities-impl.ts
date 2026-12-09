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
  detonateBomb,
  EntityType,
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
import { Spaceship } from '../spaceship';
import { SpaceshipEffectType, startEffect } from '../spaceship-effects';
import { SpaceshipAbilityProfile, SpaceshipAbilityType } from './spaceship-abilities';
import { SpecialAbilityAlmanac } from './special-ability-almanac';
import { SpecialAbilityId } from './special-ability-id';

const BOMB_SPAWN_Y_OFFSET = 16;
const ROCKET_SUPPORT_MARGIN_X = 0.05;
const SHIELD_TUNNEL_X_MARGIN = 35;
const CHRISTMAS_BULB_HUES = [0, 130, 215, 45, 285, 330];

export const specialAbilities: Record<SpecialAbilityId, SpaceshipAbilityProfile> = {
  [SpecialAbilityId.STRONGER_ENGINES]: {
    type: SpaceshipAbilityType.EQUIPMENT,
    callback: () => {}
  },
  [SpecialAbilityId.BOMB]: {
    type: SpaceshipAbilityType.DEVICE,
    callback: (spaceship: Spaceship, state: GameState) => {
      spawnEntity<Bomb>(
        {
          type: EntityType.BOMB,
          x: spaceship.x,
          y: spaceship.y - BOMB_SPAWN_Y_OFFSET,
          r: Number(SpecialAbilityAlmanac[SpecialAbilityId.BOMB].radius),
          age: 0,
          explosionTime: Number(SpecialAbilityAlmanac[SpecialAbilityId.BOMB].explosionDelay),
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
    type: SpaceshipAbilityType.DEVICE,
    callback: (spaceship: Spaceship) => {
      const owner = spaceship.alive ? spaceship : spaceship.host!;

      startEffect(
        owner,
        SpaceshipEffectType.SHIELD,
        Number(SpecialAbilityAlmanac[SpecialAbilityId.SHIELD_GENERATOR].duration)
      );
    }
  },
  [SpecialAbilityId.URGENT_ORDERS]: {
    type: SpaceshipAbilityType.DEVICE,
    callback: (spaceship: Spaceship) => {
      const owner = spaceship.alive ? spaceship : spaceship.host!;

      forEachAbility(a => {
        owner.abilities[a].cooldownTimer *= Number(
          SpecialAbilityAlmanac[SpecialAbilityId.URGENT_ORDERS].cooldownMultiplier
        );
      }, owner !== spaceship);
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
    type: SpaceshipAbilityType.DEVICE,
    callback: (spaceship: Spaceship, state: GameState) => {
      const { delay, rocketAmount, rocketSpeed, additionalDelayPerRocket, cooldown } =
        SpecialAbilityAlmanac[SpecialAbilityId.ROCKET_SUPPORT];

      const speed = Number(rocketSpeed);
      const y = GAME_HEIGHT + speed * Number(delay);
      const yOffsetPerRocket = speed * Number(additionalDelayPerRocket);

      for (let i = 0; i < Number(rocketAmount); i++) {
        spawnEntity<Rocket>(
          {
            type: EntityType.ROCKET,
            x: between(ROCKET_SUPPORT_MARGIN_X * GAME_WIDTH, (1 - ROCKET_SUPPORT_MARGIN_X) * GAME_WIDTH),
            y: y + yOffsetPerRocket * i,
            speed,
            variant: RocketVariant.POWERFUL
          },
          state
        );
      }

      for (const player of state.players) {
        if (player === spaceship || player.abilities.special !== SpecialAbilityId.ROCKET_SUPPORT) {
          continue;
        }

        player.abilities.r.cooldownTimer = Number(cooldown) * state.cooldownMultiplier;
      }
    }
  },
  [SpecialAbilityId.REBUILD]: {
    type: SpaceshipAbilityType.DEVICE,
    callback: (spaceship: Spaceship, state: GameState) => {
      const destroyedPlayer = state.players.find(player => !player.alive)!;

      destroyedPlayer.x = spaceship.x;
      destroyedPlayer.y = spaceship.y;
      destroyedPlayer.alive = true;
    },
    isDisabled: (_: Spaceship, state: GameState) => {
      return state.players.every(player => player.alive);
    }
  },
  [SpecialAbilityId.SHIELD_TUNNEL]: {
    type: SpaceshipAbilityType.EQUIPMENT,
    callback: (_: Spaceship, state: GameState) => {
      const playerXPositions = state.players.map(player => player.x);

      spawnEntity<ShieldTunnel>(
        {
          type: EntityType.SHIELD_TUNNEL,
          x1: Math.min(...playerXPositions) - SHIELD_TUNNEL_X_MARGIN,
          x2: Math.max(...playerXPositions) + SHIELD_TUNNEL_X_MARGIN,
          age: 0,
          duration: Number(SpecialAbilityAlmanac[SpecialAbilityId.SHIELD_TUNNEL].duration)
        },
        state
      );
    }
  },
  [SpecialAbilityId.ASTEROID_SCANNER]: {
    type: SpaceshipAbilityType.DEVICE,
    callback: (spaceship: Spaceship, state: GameState) => {
      const owner = spaceship.alive ? spaceship : spaceship.host!;

      spawnEntity<AsteroidScanner>(
        {
          type: EntityType.ASTEROID_SCANNER,
          owner,
          age: 0,
          duration: Number(SpecialAbilityAlmanac[SpecialAbilityId.ASTEROID_SCANNER].duration),
          scanned: []
        },
        state
      );
    }
  },

  // Christmas gifts
  [SpecialAbilityId.SNOWSTORM]: {
    type: SpaceshipAbilityType.DEVICE,
    callback: (spaceship: Spaceship, state: GameState) => {
      const { speed, maxRadius, pushForce, pushFalloff } = SpecialAbilityAlmanac[SpecialAbilityId.SNOWSTORM];

      spawnEntity<Shockwave>(
        {
          type: EntityType.SHOCKWAVE,
          x: spaceship.x,
          y: spaceship.y,
          speed: Number(speed),
          radius: 0,
          maxRadius: Number(maxRadius),
          seed: Math.random() * 1000,
          affected: new WeakSet(),
          look: 'snowstorm',
          contactCallback: (snowstorm: Shockwave, asteroid: Asteroid) => {
            const dx = asteroid.x - snowstorm.x;
            const dy = asteroid.y - snowstorm.y;
            const angle = Math.hypot(dx, dy) > 1 ? Math.atan2(dy, dx) : randomAngle();
            const strength = 1 - Number(pushFalloff) * (snowstorm.radius / snowstorm.maxRadius);

            pushAsteroid(asteroid, state, Number(pushForce) * strength, angle);
          }
        },
        state
      );
    }
  },
  [SpecialAbilityId.DEFROST_ROCKET]: {
    type: SpaceshipAbilityType.DEVICE,
    callback: (spaceship: Spaceship, state: GameState) => {
      const { speed, launchYOffset } = SpecialAbilityAlmanac[SpecialAbilityId.DEFROST_ROCKET];

      spawnEntity<Rocket>(
        {
          type: EntityType.ROCKET,
          x: spaceship.x,
          y: spaceship.y + Number(launchYOffset),
          speed: Number(speed),
          variant: RocketVariant.DEFROST
        },
        state
      );
    }
  },
  [SpecialAbilityId.DO_YOU_LIKE_MY_DECORATIONS]: {
    type: SpaceshipAbilityType.DEVICE,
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
          r: asteroid.r * Number(SpecialAbilityAlmanac[SpecialAbilityId.DO_YOU_LIKE_MY_DECORATIONS].sizeTransform),
          shape: getRegularPolygon(asteroidGlobalConstants.circleAsteroidVertexCount),
          data: {}
        });
      }
    }
  }
};
