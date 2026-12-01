import { GameState } from '../core';
import { ChristmasGift, EntityType, spawnEntity } from '../entities';
import { GAME_HEIGHT, GAME_WIDTH } from '../game-size';
import { SpaceshipAbilityType, specialAbilities, SpecialAbilityAlmanac, specialAbilityDataMap } from '../spaceships';
import { between, choose } from '../utils';
import { resetSnowflake } from './create-global-effects';
import { ChristmasGiftFallState, DifficultyMilestoneState, Snowfall } from './global-effects';
import { globalEffectsGlobalConstants } from './global-effects-global-constants';

export function tickGlobalEffects(state: GameState, deltaTime: number): void {
  const { globalEffects } = state;

  tickDifficultyMilestones(globalEffects.difficultyMilestone, state.statistics.asteroidsSpawned, deltaTime);
  if (globalEffects.snowfall) {
    tickSnowfall(globalEffects.snowfall, deltaTime);
  }
  if (globalEffects.christmasGiftFall) {
    tickChristmasGiftFall(globalEffects.christmasGiftFall, state, deltaTime);
  }
}

function tickDifficultyMilestones(state: DifficultyMilestoneState, asteroidsSpawned: number, deltaTime: number): void {
  if (state.next === null && !state.current && state.queue.length === 0) {
    return;
  }

  if (state.next !== null && isNaN(state.next)) {
    state.next = Number(Object.keys(state.messages)[0]);
  }

  if (state.next !== null && state.next <= asteroidsSpawned) {
    state.lastReached = state.next;
    state.queue.push(state.messages[state.next]);

    const nextMilestoneThreshold = Object.keys(state.messages).find(threshold => Number(threshold) > state.lastReached);
    state.next = nextMilestoneThreshold !== undefined ? Number(nextMilestoneThreshold) : null;
  }

  if (!state.current && state.queue.length > 0) {
    state.current = { text: state.queue.shift()!, age: 0 };
  }
  if (state.current) {
    state.current.age += deltaTime;
    if (state.current.age >= state.duration) {
      state.current = null;
    }
  }
}

function tickSnowfall(snowfall: Snowfall, deltaTime: number): void {
  const { margin } = globalEffectsGlobalConstants.snowfall;

  for (const snowflake of snowfall.flakes) {
    snowflake.y += snowflake.speed * deltaTime;
    snowflake.x += snowfall.wind * snowflake.windFactor * deltaTime;
    snowflake.rotation += snowflake.spin * deltaTime;

    if (snowflake.y - snowflake.radius > GAME_HEIGHT + margin) {
      resetSnowflake(snowflake, -snowflake.radius - between(0, margin));
    }

    if (snowflake.x < -margin) {
      snowflake.x += GAME_WIDTH + margin * 2;
    } else if (snowflake.x > GAME_WIDTH + margin) {
      snowflake.x -= GAME_WIDTH + margin * 2;
    }
  }
}

const CHRISTMAS_GIFT_MIN_TIMER = 0.5;
const CHRISTMAS_GIFT_MAX_TIMER = 3;
const CHRISTMAS_GIFT_RADIUS = 20;

function tickChristmasGiftFall(giftFall: ChristmasGiftFallState, state: GameState, deltaTime: number): void {
  giftFall.nextGiftIn -= deltaTime;

  if (giftFall.nextGiftIn <= 0) {
    const gift = choose(giftFall.availableGifts);
    const { type } = specialAbilities[gift];

    spawnEntity<ChristmasGift>(
      {
        type: EntityType.CHRISTMAS_GIFT,
        x: between(0, GAME_WIDTH),
        y: -CHRISTMAS_GIFT_RADIUS,
        r: CHRISTMAS_GIFT_RADIUS,
        icon: specialAbilityDataMap[gift].iconId,
        phase: 0,
        hasDevice: type === SpaceshipAbilityType.DEVICE,
        onCollect: player => {
          const previousSpecialAbility = player.abilities.r;

          previousSpecialAbility.activeTimer = isFinite(SpecialAbilityAlmanac[gift].activeTime) ? 0 : Infinity;
          previousSpecialAbility.cooldownTimer = 0;

          player.abilities.special = gift;
          player.abilities.specialProfile = specialAbilities[gift];
        }
      },
      state
    );

    giftFall.nextGiftIn += between(CHRISTMAS_GIFT_MIN_TIMER, CHRISTMAS_GIFT_MAX_TIMER, { floor: false });
  }

  for (const player of state.players) {
    const specialAbility = player.abilities.r;

    if (player.abilities.special && specialAbility.cooldownTimer > 0 && specialAbility.activeTimer === 0) {
      player.abilities.special = null;
      player.abilities.specialProfile = null;
    }
  }
}
