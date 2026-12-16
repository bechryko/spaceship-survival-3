import type { GameState } from '../core';
import { EntityType, getOvercharge, type Overcharge, spawnEntity } from '../entities';
import { GAME_WIDTH } from '../game-size';
import { between, clamp, forEachAbility } from '../utils';
import { AbilityClass } from './abilities';
import type { Spaceship } from './spaceship';
import { getCargoWeight } from './spaceship-cargo';
import { spaceshipGlobalConstants } from './spaceship-global-constants';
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

const SPACESHIP_HORIZONTAL_VELOCITY_DECREASE = 500;

function tickSpaceship(spaceship: Spaceship, state: GameState, deltaTime: number): void {
  if (spaceship.alive) {
    // Movement
    const dir = Number(spaceship.controls.right) - Number(spaceship.controls.left);
    spaceship.x += dir * calculateSpaceshipSpeed(spaceship) * deltaTime;

    const horizontalDir = Math.sign(spaceship.velocityHorizontal);
    if (horizontalDir !== 0) {
      spaceship.x += spaceship.velocityHorizontal * deltaTime;
      spaceship.velocityHorizontal -= horizontalDir * SPACESHIP_HORIZONTAL_VELOCITY_DECREASE * deltaTime;

      if (Math.sign(spaceship.velocityHorizontal) !== horizontalDir) {
        spaceship.velocityHorizontal = 0;
      }
    }

    const halfWidth = spaceship.shape.width / 2;
    spaceship.x = clamp(spaceship.x, halfWidth, GAME_WIDTH - halfWidth);

    // Permanent effects
    maintainPermanentEffects(spaceship, state);

    if (spaceship.abilities.profile.abilityClass === AbilityClass.BIOGENESIS) {
      const biomassGeneration =
        dir === 0 ? spaceshipGlobalConstants.biomassGeneration.idle : spaceshipGlobalConstants.biomassGeneration.moving;
      spaceship.cargo.biomass += biomassGeneration * deltaTime;
    }

    // Effects
    let isEndedEffect = false;
    spaceship.effects.forEach(effect => {
      effect.age += deltaTime;

      if (!isEndedEffect && effect.age >= effect.duration) {
        isEndedEffect = true;
      }
    });
    if (isEndedEffect) {
      spaceship.effects = spaceship.effects.filter(effect => effect.age < effect.duration);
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

function calculateSpaceshipSpeed(spaceship: Spaceship): number {
  let speed = spaceship.speed;

  const cargoSpeedDecrease =
    (getCargoWeight(spaceship) / spaceshipGlobalConstants.cargoSpeedPercentDecreasePerKilos) * 0.01;

  speed *= 1 - cargoSpeedDecrease;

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
