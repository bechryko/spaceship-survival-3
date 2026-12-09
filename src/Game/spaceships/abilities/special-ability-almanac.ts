import { entityGlobalConstants } from 'spaceship-survival-3/Game/entities';
import { GAME_HEIGHT, GAME_WIDTH } from 'spaceship-survival-3/Game/game-size';
import { spaceshipGlobalConstants } from '../spaceship-global-constants';
import { SpecialAbilityId } from './special-ability-id';

export interface SpecialAbilityAlmanacEntry {
  summary: string;
  shortDescription: string;
  longDescription: string[];
  activeTime: number;
  cooldown?: number;
  isMultiplayerOnly?: boolean;
  hidden?: boolean;
  [key: string]: string | string[] | number | boolean | undefined;
}

const emptyAlmanacEntry: SpecialAbilityAlmanacEntry = {
  summary: '',
  shortDescription: '',
  longDescription: [],
  activeTime: 0,
  cooldown: Infinity,
  hidden: true
};

const STRONGER_ENGINES_SPEED_BONUS_PERCENT =
  (spaceshipGlobalConstants.strongerEngines.movementSpeedMultiplier - 1) * 100;
const BOMB_EXPLOSION_DELAY = 3;
const SHIELD_GENERATOR_DURATION = 3;
const ROCKET_SUPPORT_DELAY_S = 0.9;
const ROCKET_SUPPORT_ROCKET_AMOUNT = 6;
const SHIELD_TUNNEL_DURATION = 3;
const ASTEROID_SCANNER_DURATION = 3.25;

export const SpecialAbilityAlmanac: Record<SpecialAbilityId, SpecialAbilityAlmanacEntry> = {
  [SpecialAbilityId.STRONGER_ENGINES]: {
    summary: 'A passive upgrade: the ship moves faster.',
    shortDescription: `Your spaceship moves ${STRONGER_ENGINES_SPEED_BONUS_PERCENT}% faster.`,
    longDescription: [
      `Your spaceship moves ${STRONGER_ENGINES_SPEED_BONUS_PERCENT}% faster. This equals to roughly +2 Engine Power levels.`
    ],
    activeTime: Infinity,
    movementSpeedMultiplier: spaceshipGlobalConstants.strongerEngines.movementSpeedMultiplier
  },
  [SpecialAbilityId.BOMB]: {
    summary: 'Shoots a slow bomb forward that you can set off at the right moment.',
    shortDescription: `Shoots a slow bomb forward. It explodes when you press R again, after ${BOMB_EXPLOSION_DELAY} seconds, or when it touches an asteroid, which it destroys. The blast pushes nearby asteroids away from its center.`,
    longDescription: [
      `Shoots a slow bomb forward. It explodes when you press R again, after ${BOMB_EXPLOSION_DELAY} seconds, or when it touches an asteroid, which it destroys. The blast pushes nearby asteroids away from its center in a medium range, regardless of the cause of its detonation. The cooldown starts after the bomb has detonated.`
    ],
    activeTime: BOMB_EXPLOSION_DELAY,
    reactivatable: true,
    cooldown: 30,
    explosionDelay: BOMB_EXPLOSION_DELAY,
    speed: 65,
    radius: 10
  },
  [SpecialAbilityId.SHIELD_GENERATOR]: {
    summary: 'Makes the ship immune to asteroids for a short time.',
    shortDescription: `Creates an asteroid shield for ${SHIELD_GENERATOR_DURATION} seconds, so colliding with them destroys them.`,
    longDescription: [
      `Creates a shield for ${SHIELD_GENERATOR_DURATION} seconds. Colliding with an asteroid with it destroys them instead of getting destroyed, but Iron asteroids cannot be destroyed with this, and colliding with them results in the spaceship's destruction.`,
      `The hitbox of the spaceship doesn't change despite the visuals, so when an asteroid collides with only the shield nothing happens.`
    ],
    activeTime: SHIELD_GENERATOR_DURATION,
    cooldown: 25,
    duration: SHIELD_GENERATOR_DURATION
  },
  [SpecialAbilityId.URGENT_ORDERS]: {
    summary: 'Cuts down the remaining cooldown of your other abilities.',
    shortDescription: 'Halves all active cooldowns of your other abilities.',
    longDescription: [
      "Halves all active cooldowns of your other abilities. Doesn't touch ready abilities or abilities casted later.",
      "If cast from another player's spaceship, their special ability's cooldown is also reduced."
    ],
    activeTime: 0,
    cooldown: 30,
    cooldownMultiplier: 0.5
  },
  [SpecialAbilityId.ROCKET_SUPPORT]: {
    summary: 'Calls support from your fleet to shoot rockets in your aid.',
    shortDescription: `After a ${ROCKET_SUPPORT_DELAY_S}-second delay your fleet shoots ${ROCKET_SUPPORT_ROCKET_AMOUNT} powerful rockets in random positions from behind you. This ability has a shared cooldown across all spaceships.`,
    longDescription: [
      `Calls support from your fleet that sends ${ROCKET_SUPPORT_ROCKET_AMOUNT} rockets in your aid after a ${ROCKET_SUPPORT_DELAY_S}-second delay. The rockets are positioned horizontally randomly, and are flying upwards.`,
      'These rocket are from the more powerful ones, which means on hit they can push Iron asteroids.',
      'This ability has a shared cooldown across all spaceships, so only one player should select it for maximum usage.'
    ],
    activeTime: 0,
    cooldown: 30,
    delay: ROCKET_SUPPORT_DELAY_S,
    additionalDelayPerRocket: 0.25,
    rocketAmount: ROCKET_SUPPORT_ROCKET_AMOUNT,
    rocketSpeed: 1500
  },
  [SpecialAbilityId.REBUILD]: {
    summary: "Rebuilds the destroyed spaceship, even if it's your own!",
    shortDescription: 'Rebuilds the destroyed spaceship if there is where the intact ship is.',
    longDescription: [
      "Rebuilds the other player's spaceship if destroyed, or yours, because it's a Device ability. The ship gets rebuilt where the other spaceship is at the moment."
    ],
    activeTime: 0,
    cooldown: 75,
    isMultiplayerOnly: true
  },
  [SpecialAbilityId.SHIELD_TUNNEL]: {
    summary: 'Creates a shield tunnel for all spaceships to traverse space safely.',
    shortDescription: `Creates a tunnel so that every spaceship is protected by it for ${SHIELD_TUNNEL_DURATION} seconds.`,
    longDescription: [
      `Creates a shield tunnel so that every spaceship is protected and can move safely inside it. It lasts ${SHIELD_TUNNEL_DURATION} seconds.`,
      'An Iron asteroid shatters the tunnel on contact, every other asteroid is destroyed immediately.'
    ],
    activeTime: SHIELD_TUNNEL_DURATION,
    cooldown: 35,
    duration: SHIELD_TUNNEL_DURATION,
    isMultiplayerOnly: true
  },
  [SpecialAbilityId.ASTEROID_SCANNER]: {
    summary: 'Scans asteroid in front of the spaceship.',
    shortDescription: `Starts an asteroid scanner that lasts ${ASTEROID_SCANNER_DURATION} seconds, scanning asteroid in front of the spaceship. Completed scan levels award asteroid knowledge.`,
    longDescription: [
      `Starts an asteroid scanner that lasts ${ASTEROID_SCANNER_DURATION} seconds, scanning asteroid in front of the spaceship in a medium-sized cone shape. Scanning an asteroid is continuously giving scan level (approximately ${(1 / entityGlobalConstants.asteroidScanner.scanSpeed).toFixed(2)}s per level), and for each completed scan level an asteroid knowledge is gained for the spaceship.`,
      'The asteroid scan level is cumulative across multiple scanning players, as well as between science probes and asteroid scanners.'
    ],
    activeTime: ASTEROID_SCANNER_DURATION,
    cooldown: 15,
    duration: ASTEROID_SCANNER_DURATION
  },

  // Christmas gifts
  [SpecialAbilityId.SNOWSTORM]: {
    ...emptyAlmanacEntry,
    speed: 500,
    maxRadius: Math.max(GAME_WIDTH, GAME_HEIGHT),
    pushForce: 100,
    pushFalloff: 0.6,
    cosmicGiftsMode: true
  },
  [SpecialAbilityId.DEFROST_ROCKET]: {
    ...emptyAlmanacEntry,
    speed: 600,
    launchYOffset: -12,
    cosmicGiftsMode: true
  },
  [SpecialAbilityId.DO_YOU_LIKE_MY_DECORATIONS]: {
    ...emptyAlmanacEntry,
    sizeTransform: 0.85,
    cosmicGiftsMode: true
  }
} as const;
