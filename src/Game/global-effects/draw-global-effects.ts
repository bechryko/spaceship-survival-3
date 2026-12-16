import { coreGlobalConstants, type GameState } from '../core';
import { GAME_HEIGHT, GAME_WIDTH } from '../game-size';
import { clamp01, easeOutCubic, withAlpha } from '../utils';
import type { DifficultyMilestoneState, Snowfall, SnowfallLayer } from './global-effects';

export function drawGlobalEffects(ctx: CanvasRenderingContext2D, state: GameState): void {
  const { globalEffects } = state;

  if (globalEffects.difficultyMilestone.current) {
    drawDifficultyNotice(ctx, globalEffects.difficultyMilestone);
  }
  if (globalEffects.snowfall) {
    drawSnowfall(ctx, globalEffects.snowfall, 'front');
  }
}

const DIFFICULTY_NOTICE_POP_IN_TIME = 0.25;
const DIFFICULTY_NOTICE_FADE_OUT_TIME = 0.45;
const DIFFICULTY_NOTICE_MIN_FLASH_ALPHA = 0.3;
const DIFFICULTY_NOTICE_FLASHES_PER_SECOND = 2;
const DIFFICULTY_NOTICE_FONT_SIZE = 30;
const DIFFICULTY_NOTICE_PADDING_X = 32;
const DIFFICULTY_NOTICE_PADDING_Y = 16;
const DIFFICULTY_NOTICE_EDGE_MARGIN = 20;
const DIFFICULTY_NOTICE_BACKGROUND_COLOR = 'rgba(18, 27, 45, 0.6)';
const DIFFICULTY_NOTICE_BORDER_COLOR = 'rgba(255, 209, 102, 0.45)';
const DIFFICULTY_NOTICE_TEXT_COLOR = '#ffd166';
const DIFFICULTY_NOTICE_GLOW_COLOR = 'rgba(255, 209, 102, 0.9)';

function drawDifficultyNotice(ctx: CanvasRenderingContext2D, state: DifficultyMilestoneState): void {
  const notice = state.current;
  if (!notice) {
    return;
  }

  const { text, age } = notice;
  const appear = clamp01(age / DIFFICULTY_NOTICE_POP_IN_TIME);
  const fade = Math.min(appear, clamp01((state.duration - age) / DIFFICULTY_NOTICE_FADE_OUT_TIME));
  const scale = 1 + 0.35 * (1 - easeOutCubic(appear));

  const flash =
    age < DIFFICULTY_NOTICE_POP_IN_TIME
      ? 1
      : DIFFICULTY_NOTICE_MIN_FLASH_ALPHA +
        (1 - DIFFICULTY_NOTICE_MIN_FLASH_ALPHA) *
          (0.5 + 0.5 * Math.sin(age * Math.PI * 2 * DIFFICULTY_NOTICE_FLASHES_PER_SECOND));

  ctx.save();
  ctx.font = `700 ${DIFFICULTY_NOTICE_FONT_SIZE}px ${coreGlobalConstants.hud.fontFamily}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const pillWidth = ctx.measureText(text).width + DIFFICULTY_NOTICE_PADDING_X * 2;
  const pillHeight = DIFFICULTY_NOTICE_FONT_SIZE + DIFFICULTY_NOTICE_PADDING_Y * 2;
  const fit = Math.min(1, (GAME_WIDTH - DIFFICULTY_NOTICE_EDGE_MARGIN * 2) / (pillWidth * scale)); // long messages shrink instead of running off

  ctx.translate(GAME_WIDTH / 2, GAME_HEIGHT / 2);
  ctx.scale(scale * fit, scale * fit);
  ctx.globalAlpha = fade;

  // Pill
  ctx.beginPath();
  ctx.roundRect(-pillWidth / 2, -pillHeight / 2, pillWidth, pillHeight, pillHeight / 2);
  ctx.fillStyle = DIFFICULTY_NOTICE_BACKGROUND_COLOR;
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = DIFFICULTY_NOTICE_BORDER_COLOR;
  ctx.stroke();

  // Flashing text with a glow
  ctx.globalAlpha = fade * flash;
  ctx.shadowColor = DIFFICULTY_NOTICE_GLOW_COLOR;
  ctx.shadowBlur = 14;
  ctx.fillStyle = DIFFICULTY_NOTICE_TEXT_COLOR;
  ctx.fillText(text, 0, 1);

  ctx.restore();
}

const SNOWFLAKE_COLOR = '#e8f4ff';
const SNOWFLAKE_BOKEH_COLOR = '#d7eaff';

export function drawSnowfall(ctx: CanvasRenderingContext2D, snowfall: Snowfall, layer: SnowfallLayer): void {
  for (const flake of snowfall.flakes) {
    if (flake.layer !== layer) {
      continue;
    }

    switch (flake.kind) {
      case 'dot':
        drawDot(ctx, flake.x, flake.y, flake.radius, flake.opacity);
        break;
      case 'crystal':
        drawCrystal(ctx, flake.x, flake.y, flake.radius, flake.rotation, flake.opacity);
        break;
      case 'bokeh':
        drawBokeh(ctx, flake.x, flake.y, flake.radius, flake.opacity);
        break;
    }
  }
}

function drawDot(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, opacity: number): void {
  ctx.fillStyle = withAlpha(SNOWFLAKE_COLOR, opacity);
  ctx.beginPath();
  ctx.arc(x, y, size, 0, Math.PI * 2);
  ctx.fill();
}

/** A six-armed snowflake: each arm has two small branches near its tip. */
function drawCrystal(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rotation: number,
  opacity: number
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.strokeStyle = withAlpha(SNOWFLAKE_COLOR, opacity);
  ctx.lineWidth = Math.max(0.7, size * 0.14);
  ctx.lineCap = 'round';

  ctx.beginPath();
  for (let arm = 0; arm < 6; arm++) {
    const angle = (arm * Math.PI) / 3;
    const armX = Math.cos(angle);
    const armY = Math.sin(angle);
    ctx.moveTo(0, 0);
    ctx.lineTo(armX * size, armY * size);

    // The branches start 60% of the way out and lean back toward the middle
    const branchX = armX * size * 0.62;
    const branchY = armY * size * 0.62;
    for (const side of [-1, 1]) {
      const branchAngle = angle + side * (Math.PI / 5);
      ctx.moveTo(branchX, branchY);
      ctx.lineTo(branchX + Math.cos(branchAngle) * size * 0.3, branchY + Math.sin(branchAngle) * size * 0.3);
    }
  }
  ctx.stroke();

  ctx.restore();
}

/** A big, soft, nearly see-through disc: a flake so close to the camera that it is out of focus. */
function drawBokeh(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, opacity: number): void {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, size);
  gradient.addColorStop(0, withAlpha(SNOWFLAKE_BOKEH_COLOR, opacity));
  gradient.addColorStop(0.7, withAlpha(SNOWFLAKE_BOKEH_COLOR, opacity * 0.5));
  gradient.addColorStop(1, withAlpha(SNOWFLAKE_BOKEH_COLOR, 0));

  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(x, y, size, 0, Math.PI * 2);
  ctx.fill();
}
