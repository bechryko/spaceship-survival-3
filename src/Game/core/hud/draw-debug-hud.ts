import { Settings } from 'spaceship-survival-3/context';
import { calculateSizeIncrease } from 'spaceship-survival-3/Game/asteroids';
import { backgroundGlobalConstants } from 'spaceship-survival-3/Game/background';
import { GAME_HEIGHT, GAME_WIDTH } from 'spaceship-survival-3/Game/game-size';
import { countIf, splitIntoLines, withAlpha } from 'spaceship-survival-3/Game/utils';
import { displayKeyCode } from 'spaceship-survival-3/utility';
import { FpsCounter } from '../create-game-state';
import { GameState } from '../game-state';
import { drawKeySlot, setHUDFont } from './hud-drawing-utils';

const DEBUG_HUD_MARGIN = 10;
const DEBUG_HUD_FONT_WEIGHT = 500;
const DEBUG_HUD_TEXT_COLOR = withAlpha('#e8f1f2', 0.6);

const FPS_BOTTOM_MARGIN = DEBUG_HUD_MARGIN;
const FPS_LOW_COLOR = '#ff8f8f';
const FPS_FONT_SIZE = 14;
const FPS_LOW_THRESHOLD = 30;

const DIVIDER = '';
const INDENT = ' '.repeat(3) + '- ';

export function drawFps(ctx: CanvasRenderingContext2D, counter: FpsCounter, isGameSlowed: boolean): void {
  if (counter.fps === 0) {
    return;
  }

  const additionalText = isGameSlowed ? ' (actual)' : '';

  ctx.save();
  setHUDFont(ctx, DEBUG_HUD_FONT_WEIGHT, FPS_FONT_SIZE);
  ctx.fillStyle = counter.fps < FPS_LOW_THRESHOLD ? FPS_LOW_COLOR : DEBUG_HUD_TEXT_COLOR;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'bottom';
  ctx.fillText(`${Math.round(counter.fps)} FPS` + additionalText, DEBUG_HUD_MARGIN, GAME_HEIGHT - FPS_BOTTOM_MARGIN);
  ctx.restore();
}

const DEBUG_STATISTICS_TOP_MARGIN = GAME_HEIGHT * 0.35;
const DEBUG_STATISTICS_GAP = 5;
const DEBUG_STATISTICS_FONT_SIZE = 12;

export function drawDebugHUD(ctx: CanvasRenderingContext2D, state: GameState): void {
  drawLeftDebugStatistics(ctx, state);
  drawRightDebugStatistics(ctx, state);
}

function drawLeftDebugStatistics(ctx: CanvasRenderingContext2D, state: GameState): void {
  const { asteroidsSpawned } = state.statistics;
  const { level1, level2, level3 } = state.asteroidSpawning.blueprints;
  const spawnChanceObject = state.asteroidSpawning.spawnChances.findLast(
    spawnChance => spawnChance.threshold <= asteroidsSpawned
  );
  const level2AsteroidChance = spawnChanceObject?.level2Chance ?? 0;
  const level3AsteroidChance = level3 ? (spawnChanceObject?.level3Chance ?? 0) : 0;
  const level1AsteroidChance = 1 - level2AsteroidChance - level3AsteroidChance;

  const { waveSpawn } = state.asteroidSpawning.timer;
  const waveLevel = state.asteroidSpawning.waveLevels.findLast(lvl => lvl.threshold <= asteroidsSpawned);
  const biggerWaveChancesText =
    Object.entries(waveLevel?.biggerWaveChances ?? {})
      .map(([asteroids, chance]) => `${asteroids} - ${chance * 100}%`)
      .join(', ') || 'only 2';

  const smallStarCount = countIf(state.visual.stars, s => s.size <= backgroundGlobalConstants.stars.smallStarMaxSize);

  const level1AsteroidLines = [
    `Level 1 asteroids (${Math.round(level1AsteroidChance * 100)}% chance):`,
    ...level1.map(blueprint => {
      const sizeIncrease = calculateSizeIncrease(blueprint, state);
      return `${INDENT}${blueprint.type} (${blueprint.minSize + sizeIncrease.minSizeIncrease} - ${blueprint.maxSize + sizeIncrease.maxSizeIncrease})`;
    })
  ];
  const level2AsteroidLines = [
    `Level 2 asteroids (${Math.round(level2AsteroidChance * 100)}% chance):`,
    ...level2.map(blueprint => {
      const sizeIncrease = calculateSizeIncrease(blueprint, state);
      return `${INDENT}${blueprint.type} (${blueprint.minSize + sizeIncrease.minSizeIncrease} - ${blueprint.maxSize + sizeIncrease.maxSizeIncrease})`;
    })
  ];
  const level3AsteroidLines = [
    `Level 3 asteroids (${Math.round(level3AsteroidChance * 100)}% chance):`,
    ...(level3?.map(blueprint => {
      const sizeIncrease = calculateSizeIncrease(blueprint, state);
      return `${INDENT}${blueprint.type} (${blueprint.minSize + sizeIncrease.minSizeIncrease} - ${blueprint.maxSize + sizeIncrease.maxSizeIncrease})`;
    }) ?? [])
  ];

  const leftDebugStatisticsLines = [
    `Asteroids: ${state.asteroids.length} (${countIf(state.asteroids, a => a.active)} active)`,
    `Entities: ${state.entities.length} (${countIf(state.entities, e => e.active)} active)`,
    `Visual effects: ${state.visualEffects.length} (${countIf(state.visualEffects, ve => ve.active)} active)`,
    `Stars: ${state.visual.stars.length} (${smallStarCount} small, ${state.visual.stars.length - smallStarCount} large)`,
    DIVIDER,
    `Asteroid spawn timer: ${state.asteroidSpawning.timer.elapsed.toFixed(1)}s / ${state.asteroidSpawning.timer.spawnTime.toFixed(3)}s`,
    ...(level1AsteroidLines.length > 1 ? level1AsteroidLines : []),
    ...(level2AsteroidLines.length > 1 ? level2AsteroidLines : []),
    ...(level3AsteroidLines.length > 1 ? level3AsteroidLines : []),
    `Asteroid wave: ${state.asteroidSpawning.waveLevels.length === 0 ? 'off' : !waveLevel ? `starts from ${state.asteroidSpawning.waveLevels[0].threshold}` : `in ${waveSpawn} (${biggerWaveChancesText})`}`
  ];

  drawDebugStatistics(
    ctx,
    leftDebugStatisticsLines.filter(line => line !== null),
    'left'
  );
}

function drawRightDebugStatistics(ctx: CanvasRenderingContext2D, state: GameState): void {
  const rightDebugStatisticsLines = [
    `Game mode: ${state.mode}`,
    `Game status: ${state.status}`,
    `Game speed: ${state.speed * 100}%`,
    `Ability cooldown multiplier: ${state.cooldownMultiplier}`,
    `Next Difficulty Milestone: ${state.globalEffects.difficultyMilestone.next ?? 'reached all'}`,
    DIVIDER,
    `Bonus score:`,
    `${INDENT}asteroids destroyed: ${state.statistics.bonusScore.asteroidsDestroyed.toFixed(2)}`,
    `${INDENT}cargo: ${state.statistics.bonusScore.cargo.toFixed(2)}`
  ];

  drawDebugStatistics(
    ctx,
    rightDebugStatisticsLines.filter(line => line !== null),
    'right'
  );
}

function drawDebugStatistics(ctx: CanvasRenderingContext2D, lines: string[], alignment: 'left' | 'right'): void {
  const x = alignment === 'left' ? DEBUG_HUD_MARGIN : GAME_WIDTH - DEBUG_HUD_MARGIN;

  ctx.save();

  setHUDFont(ctx, DEBUG_HUD_FONT_WEIGHT, DEBUG_STATISTICS_FONT_SIZE);
  ctx.fillStyle = DEBUG_HUD_TEXT_COLOR;
  ctx.textAlign = alignment;
  ctx.textBaseline = 'middle';

  lines.forEach((line, idx) =>
    ctx.fillText(line, x, DEBUG_STATISTICS_TOP_MARGIN + (DEBUG_STATISTICS_FONT_SIZE + DEBUG_STATISTICS_GAP) * idx)
  );

  ctx.restore();
}

interface ControlKey {
  key: string;
  label: string;
}

const HUD_SLOT_SIZE = 36;
const HUD_SLOT_GAP = 8;
const HUD_SLOT_VERTICAL_MARGIN = 30;

export function drawDebugControlKeys(ctx: CanvasRenderingContext2D, state: GameState, settings: Settings): void {
  const debugControlKeyLines: ControlKey[][] = [
    [
      { key: displayKeyCode(settings.controls.debug.toggleAsteroidDebug), label: 'Toggle asteroid debug' },
      { key: displayKeyCode(settings.controls.debug.toggleKeys), label: 'Toggle Debug keys' },
      { key: displayKeyCode(settings.controls.debug.toggleHud), label: 'Toggle Debug HUD' }
    ]
  ];

  if (state.debug.keysVisible) {
    debugControlKeyLines.push([
      { key: displayKeyCode(settings.controls.debug.extraFastGameSpeed), label: 'Extra fast speed' },
      { key: displayKeyCode(settings.controls.debug.fastGameSpeed), label: 'Fast speed' },
      { key: displayKeyCode(settings.controls.debug.normalGameSpeed), label: 'Normal speed' },
      { key: displayKeyCode(settings.controls.debug.slowGameSpeed), label: 'Slow speed' },
      { key: displayKeyCode(settings.controls.debug.extraSlowGameSpeed), label: 'Extra slow speed' },
      { key: displayKeyCode(settings.controls.debug.extraExtraSlowGameSpeed), label: 'Extra-extra slow speed' }
    ]);
  }

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  debugControlKeyLines.forEach((controlKeyLine, lineIndex) => {
    controlKeyLine.forEach((controlKeySlot, index) => {
      drawKeySlot(
        ctx,
        GAME_WIDTH - DEBUG_HUD_MARGIN - HUD_SLOT_SIZE * (index + 1) - HUD_SLOT_GAP * index,
        GAME_HEIGHT -
          DEBUG_HUD_MARGIN -
          (HUD_SLOT_SIZE + HUD_SLOT_VERTICAL_MARGIN) * (lineIndex + 1) -
          HUD_SLOT_GAP * lineIndex,
        HUD_SLOT_SIZE,
        controlKeySlot.key,
        splitIntoLines(ctx, controlKeySlot.label, HUD_SLOT_SIZE + HUD_SLOT_GAP / 2)
      );
    });
  });

  ctx.restore();
}
