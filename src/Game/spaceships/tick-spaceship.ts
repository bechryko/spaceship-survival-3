import { asteroidGlobalConstants, destroyAsteroid, hasIronImmunity } from '../asteroids';
import type { GameState } from '../core';
import { EntityType, getOvercharge, type Overcharge, releasePlasmaProjectiles, spawnEntity } from '../entities';
import { isAsteroidTouchingRect } from '../entities/hit-tests';
import { GAME_WIDTH } from '../game-size';
import { between, clamp, forEachAbility } from '../utils';
import { createVisualEffect, type Teleport, visualEffectGlobalConstants, VisualEffectType } from '../visual-effects';
import { AbilityClass, abilityGlobalConstants } from './abilities';
import { tickWings } from './class-specific';
import type { Spaceship } from './spaceship';
import { getCargoWeight } from './spaceship-cargo';
import { findEffect, onEffectEnded, removeEffect, SpaceshipEffectType, startEffect } from './spaceship-effects';
import { spaceshipGlobalConstants } from './spaceship-global-constants';
import { ignoreSpaceship, isAbilityBeingHeld } from './spaceship-utils';
import { SpecialAbilityId } from './special-abilities';

export function tickSpaceships(state: GameState, deltaTime: number): void {
  const isBonusScoring =
    Math.floor(state.statistics.time / spaceshipGlobalConstants.cargoScoring.scoringInterval) !==
    Math.floor((state.statistics.time - deltaTime) / spaceshipGlobalConstants.cargoScoring.scoringInterval);

  for (const player of state.players) {
    tickSpaceship(player, state, deltaTime);

    if (isBonusScoring) {
      state.statistics.bonusScore.cargo += calculateSpaceshipCargoScoring(player);
    }
  }
}

function calculateSpaceshipCargoScoring(spaceship: Spaceship): number {
  if (!spaceship.cargo) {
    return 0;
  }

  return spaceship.cargo.platinum * spaceshipGlobalConstants.cargoScoring.platinumKgBonusScore;
}

const SPACESHIP_VELOCITY_DECREASE = 500;

function tickSpaceship(spaceship: Spaceship, state: GameState, deltaTime: number): void {
  if (ignoreSpaceship(spaceship)) {
    const teleportingEffect = findEffect(spaceship, SpaceshipEffectType.TELEPORTING);
    if (teleportingEffect) {
      teleportingEffect.age += deltaTime;
      spaceship.effects = spaceship.effects.filter(effect => effect.age < effect.duration);
    }
    return;
  }

  if (spaceship.alive) {
    const isCruising =
      spaceship.abilities.profile.abilityClass === AbilityClass.CRUISER && isAbilityBeingHeld(spaceship, 'w', state);

    // Movement
    const dir = Number(spaceship.controls.right) - Number(spaceship.controls.left);
    const isMovingDiagonal = dir !== 0 && isCruising;
    const speedMultiplier = isMovingDiagonal ? Math.SQRT1_2 : 1;
    spaceship.x += dir * calculateSpaceshipSpeed(spaceship) * speedMultiplier * deltaTime;

    const horizontalDir = Math.sign(spaceship.velocityHorizontal);
    if (horizontalDir !== 0) {
      spaceship.x += spaceship.velocityHorizontal * deltaTime;
      spaceship.velocityHorizontal -= horizontalDir * SPACESHIP_VELOCITY_DECREASE * deltaTime;

      if (Math.sign(spaceship.velocityHorizontal) !== horizontalDir) {
        spaceship.velocityHorizontal = 0;
      }
    }
    const verticalDir = Math.sign(spaceship.velocity);
    if (verticalDir !== 0) {
      spaceship.y += spaceship.velocity * deltaTime;
      spaceship.velocity -= verticalDir * SPACESHIP_VELOCITY_DECREASE * deltaTime;

      if (Math.sign(spaceship.velocity) !== verticalDir) {
        spaceship.velocity = 0;
      }
    }

    const halfWidth = spaceship.shape.width / 2;
    spaceship.x = clamp(spaceship.x, halfWidth, GAME_WIDTH - halfWidth);
    spaceship.y = clamp(spaceship.y, spaceshipGlobalConstants.maxY, spaceshipGlobalConstants.defaultY);

    if (isCruising) {
      spaceship.y = Math.max(
        spaceshipGlobalConstants.maxY,
        spaceship.y - asteroidGlobalConstants.defaultSpeed * speedMultiplier * deltaTime
      );

      if (spaceship.y <= spaceshipGlobalConstants.maxY) {
        const { q, w } = spaceship.abilities;

        if (q.activeTimer > 0) {
          releasePlasmaProjectiles(
            state,
            spaceship.x,
            spaceship.y,
            abilityGlobalConstants[AbilityClass.CRUISER].w.plasmaDirections
          );

          q.activeTimer = 0;
          removeEffect(spaceship, SpaceshipEffectType.ENGINE_BOOST);
        } else {
          q.cooldownTimer = 0;
        }

        teleportSpaceship(spaceship, state, { y: spaceshipGlobalConstants.defaultY });

        w.cooldownTimer = abilityGlobalConstants[AbilityClass.CRUISER].w.teleportCooldown * state.cooldownMultiplier;
        w.isPressed = false;
        return;
      }
    } else if (spaceship.y < spaceshipGlobalConstants.defaultY) {
      spaceship.y = Math.min(
        spaceshipGlobalConstants.defaultY,
        spaceship.y + asteroidGlobalConstants.defaultSpeed * deltaTime
      );
    }

    // Permanent effects
    maintainPermanentEffects(spaceship, state);

    if (spaceship.abilities.profile.abilityClass === AbilityClass.BIOGENESIS) {
      const biomassGeneration =
        dir === 0 ? spaceshipGlobalConstants.biomassGeneration.idle : spaceshipGlobalConstants.biomassGeneration.moving;
      spaceship.cargo.biomass += biomassGeneration * deltaTime;
    }

    tickWings(spaceship, deltaTime);

    // Effects
    if (findEffect(spaceship, SpaceshipEffectType.ENGINE_BOOST)) {
      tickEngineBoostEffect(spaceship, state);
    }

    let isEndedEffect = false;
    spaceship.effects.forEach(effect => {
      effect.age += deltaTime;

      if (!isEndedEffect && effect.age >= effect.duration) {
        isEndedEffect = true;
      }
    });
    if (isEndedEffect) {
      const endedEffects = spaceship.effects.filter(effect => effect.age >= effect.duration);
      spaceship.effects = spaceship.effects.filter(effect => effect.age < effect.duration);
      endedEffects.forEach(effect => onEffectEnded(spaceship, effect));
    }
  } else {
    const host = spaceship.host!;

    spaceship.x = host.x;
    spaceship.y = host.y;
  }

  // Abilities
  forEachAbility(abilityIdx => {
    const ability = spaceship.abilities[abilityIdx];

    const isActive = ability.activeTimer > 0;
    ability.activeTimer = Math.max(0, ability.activeTimer - deltaTime);
    if (!isActive) {
      ability.cooldownTimer = Math.max(0, ability.cooldownTimer - deltaTime);
    }
  }, true);
}

function teleportSpaceship(spaceship: Spaceship, state: GameState, to: { x?: number; y?: number }): void {
  createVisualEffect<Teleport>(
    {
      type: VisualEffectType.TELEPORT,
      duration: visualEffectGlobalConstants.teleport.duration,
      owner: spaceship,
      fromX: spaceship.x,
      fromY: spaceship.y
    },
    state
  );

  if (to.x) {
    spaceship.x = to.x;
  }
  if (to.y) {
    spaceship.y = to.y;
  }

  const { arrivalStart, shipFadeInTime } = visualEffectGlobalConstants.teleport;
  startEffect(spaceship, SpaceshipEffectType.TELEPORTING, arrivalStart + shipFadeInTime);
}

function calculateSpaceshipSpeed(spaceship: Spaceship): number {
  let speed = spaceship.speed;

  const cargoSpeedDecrease =
    (getCargoWeight(spaceship) / spaceshipGlobalConstants.cargoSpeedPercentDecreasePerKilos) * 0.01;

  speed *= 1 - cargoSpeedDecrease;

  if (findEffect(spaceship, SpaceshipEffectType.OVERLOADED_ENGINES)) {
    speed *= abilityGlobalConstants[AbilityClass.CRUISER].e.overloadSpeedMultiplier;
  }

  return speed;
}

function maintainPermanentEffects(spaceship: Spaceship, state: GameState): void {
  // Coil Overcharge maintenance
  const overcharge = getOvercharge(spaceship, state);
  if (spaceship.abilities.special === SpecialAbilityId.COIL_OVERCHARGE && !overcharge) {
    spawnEntity<Overcharge>(
      {
        type: EntityType.OVERCHARGE,
        owner: spaceship,
        charge: 0,
        animation: between(0, 10, { floor: false }),
        strikes: []
      },
      state
    );
  } else if (spaceship.abilities.special !== SpecialAbilityId.COIL_OVERCHARGE && overcharge) {
    overcharge.active = false;
  }
}

const ENGINE_BOOST_ASTEROID_EXPLOSION_MULTIPLIER = 1.1;

function tickEngineBoostEffect(spaceship: Spaceship, state: GameState): void {
  for (const asteroid of state.asteroids) {
    if (!asteroid.active || hasIronImmunity(asteroid)) {
      continue;
    }

    if (
      isAsteroidTouchingRect(
        asteroid,
        spaceship.x - spaceship.shape.width / 2,
        spaceship.y,
        spaceship.x + spaceship.shape.width / 2,
        spaceship.y + abilityGlobalConstants[AbilityClass.CRUISER].q.boostedFlameMaxLength
      )
    ) {
      destroyAsteroid(asteroid, state, ENGINE_BOOST_ASTEROID_EXPLOSION_MULTIPLIER);
    }
  }
}
