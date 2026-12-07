import { Settings } from 'spaceship-survival-3/context';
import { calculateSizeIncrease, regularAsteroidBlueprint } from 'spaceship-survival-3/Game/asteroids';
import { backgroundGlobalConstants } from 'spaceship-survival-3/Game/background';
import { GAME_HEIGHT, GAME_WIDTH } from 'spaceship-survival-3/Game/game-size';
import { countIf, splitIntoLines } from 'spaceship-survival-3/Game/utils';
import { displayKeyCode } from 'spaceship-survival-3/utility';
import { FpsCounter } from '../create-game-state';
import { GameState } from '../game-state';
import { drawKeySlot, setHUDFont } from './hud-drawing-utils';

const DEBUG_HUD_MARGIN = 10;
const DEBUG_HUD_FONT_WEIGHT = 500;
const DEBUG_HUD_TEXT_COLOR = 'rgba(232, 241, 242, 0.6)';

const FPS_BOTTOM_MARGIN = DEBUG_HUD_MARGIN;
const FPS_LOW_COLOR = '#ff8f8f';
const FPS_FONT_SIZE = 14;
const FPS_LOW_THRESHOLD = 30;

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

const DEBUG_STATISTICS_TOP_MARGIN = GAME_HEIGHT * 0.3;
const DEBUG_STATISTICS_GAP = 5;
const DEBUG_STATISTICS_FONT_SIZE = 12;

export function drawDebugHUD(ctx: CanvasRenderingContext2D, state: GameState): void {
  drawLeftDebugStatistics(ctx, state);
  drawRightDebugStatistics(ctx, state);
}

function drawLeftDebugStatistics(ctx: CanvasRenderingContext2D, state: GameState): void {
  const { asteroidsSpawned } = state.statistics;
  const spawnChanceObject = state.asteroidSpawnChances.findLast(
    spawnChance => spawnChance.threshold <= asteroidsSpawned
  );
  const level2AsteroidChance = spawnChanceObject?.level2Chance ?? 0;
  const level3AsteroidChance = state.asteroidBlueprints.level3 ? (spawnChanceObject?.level3Chance ?? 0) : 0;
  const level1AsteroidChance = 1 - level2AsteroidChance - level3AsteroidChance;

  const level1AsteroidSizeIncrease = calculateSizeIncrease(state.asteroidBlueprints.level1, asteroidsSpawned);
  const level2AsteroidSizeIncrease = calculateSizeIncrease(state.asteroidBlueprints.level2, asteroidsSpawned);
  const level3AsteroidSizeIncrease = calculateSizeIncrease(
    state.asteroidBlueprints.level3 ?? state.asteroidBlueprints.level2,
    asteroidsSpawned
  );

  const { asteroidWaveSpawn } = state.spawnTimer;
  const waveLevel = state.asteroidWaveLevels.findLast(lvl => lvl.threshold <= asteroidsSpawned);
  const biggerWaveChancesText =
    Object.entries(waveLevel?.biggerWaveChances ?? {})
      .map(([asteroids, chance]) => `${asteroids} - ${chance * 100}%`)
      .join(', ') || 'only 2';

  const smallStarCount = countIf(state.visual.stars, s => s.size <= backgroundGlobalConstants.stars.smallStarMaxSize);

  const divider = '';
  const leftDebugStatisticsLines = [
    `Asteroids: ${state.asteroids.length} (${countIf(state.asteroids, a => a.active)} active)`,
    `Entities: ${state.entities.length} (${countIf(state.entities, e => e.active)} active)`,
    `Stars: ${state.visual.stars.length} (${smallStarCount} small, ${state.visual.stars.length - smallStarCount} large)`,
    divider,
    `Asteroid spawn timer: ${state.spawnTimer.timer.toFixed(1)}s / ${state.spawnTimer.spawnTime.toFixed(3)}s`,
    `Level 1 asteroid: ${state.asteroidBlueprints.level1.type} (${Math.round(level1AsteroidChance * 100)}% chance)`,
    `Level 1 asteroid size: ${regularAsteroidBlueprint.minSize + level1AsteroidSizeIncrease.minSizeIncrease} - ${regularAsteroidBlueprint.maxSize + level1AsteroidSizeIncrease.maxSizeIncrease}`,
    `Level 2 asteroid: ${state.asteroidBlueprints.level2.type} (${level2AsteroidChance * 100}% chance)`,
    `Level 2 asteroid size: ${state.asteroidBlueprints.level2.minSize + level2AsteroidSizeIncrease.minSizeIncrease} - ${state.asteroidBlueprints.level2.maxSize + level2AsteroidSizeIncrease.maxSizeIncrease}`,
    `Level 3 asteroid: ${state.asteroidBlueprints.level3?.type ?? 'none'} (${level3AsteroidChance * 100}% chance)`,
    state.asteroidBlueprints.level3
      ? `Level 3 asteroid size: ${state.asteroidBlueprints.level3.minSize + level3AsteroidSizeIncrease.minSizeIncrease} - ${state.asteroidBlueprints.level3.maxSize + level3AsteroidSizeIncrease.maxSizeIncrease}`
      : null,
    `Asteroid wave: ${state.asteroidWaveLevels.length === 0 ? 'off' : !waveLevel ? `starts from ${state.asteroidWaveLevels[0].threshold}` : `in ${asteroidWaveSpawn} (${biggerWaveChancesText})`}`
  ];

  drawDebugStatistics(
    ctx,
    leftDebugStatisticsLines.filter(line => line !== null),
    'left'
  );
}

function drawRightDebugStatistics(ctx: CanvasRenderingContext2D, state: GameState): void {
  const leftDebugStatisticsLines = [
    `Game mode: ${state.mode}`,
    `Game status: ${state.status}`,
    `Game speed: ${state.speed * 100}%`,
    `Next Difficulty Milestone: ${state.globalEffects.difficultyMilestone.next ?? 'reached all'}`
  ];

  drawDebugStatistics(
    ctx,
    leftDebugStatisticsLines.filter(line => line !== null),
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
