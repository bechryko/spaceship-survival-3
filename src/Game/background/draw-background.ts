import { GameState } from '../core';
import { GAME_HEIGHT, GAME_WIDTH } from '../game-size';
import { drawSnowfall } from '../global-effects';
import { withAlpha } from '../utils';
import { Star } from './background';
import { backgroundGlobalConstants } from './background-global-constants';

export function drawBackground(ctx: CanvasRenderingContext2D, state: GameState): void {
  ctx.fillStyle = state.visual.backgroundColor;
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  if (state.visual.drawFeatureAfterStars) {
    drawStars(ctx, state.visual.stars);
  }

  ctx.save();
  ctx.drawImage(state.visual.backgroundFeatureImage, 0, 0, GAME_WIDTH, GAME_HEIGHT);
  ctx.restore();

  if (!state.visual.drawFeatureAfterStars) {
    drawStars(ctx, state.visual.stars);
  }

  if (state.globalEffects.snowfall) {
    drawSnowfall(ctx, state.globalEffects.snowfall, 'back');
  }
}

export function drawStars(ctx: CanvasRenderingContext2D, stars: Star[]): void {
  for (const star of stars) {
    /* Two sine waves at different speeds give an irregular twinkle instead of a
    steady pulse. The result stays between roughly 0.1 and 1. */
    const phase = star.startingPhase + star.phaseChange;
    const pulse = 0.55 + 0.3 * Math.sin(phase) + 0.15 * Math.sin(phase * 3.7);

    ctx.globalAlpha = star.brightness * pulse;
    ctx.fillStyle = star.tint;

    if (star.size > backgroundGlobalConstants.stars.smallStarMaxSize) {
      drawLargeStar(ctx, star, pulse);
    } else {
      ctx.fillRect(star.x, star.y, star.size, star.size);
    }
  }

  ctx.globalAlpha = 1;
}

const LARGE_STAR_HALO_RADIUS_MULTIPLIER = 3;
const LARGE_STAR_SPIKE_MIN_MULTIPLIER = 2.5;
const LARGE_STAR_SPIKE_MAX_MULTIPLIER = 6.5;
const LARGE_STAR_SPIKE_MIN_WIDTH = 0.7;
const LARGE_STAR_SPIKE_SIZE_SCALE = 0.12;

function drawLargeStar(ctx: CanvasRenderingContext2D, star: Star, pulse: number): void {
  const { x, y, size } = star;

  // Soft halo
  const haloRadius = size * LARGE_STAR_HALO_RADIUS_MULTIPLIER;
  const halo = ctx.createRadialGradient(x, y, 0, x, y, haloRadius);
  halo.addColorStop(0, withAlpha(star.tint, 0.45));
  halo.addColorStop(0.4, withAlpha(star.tint, 0.15));
  halo.addColorStop(1, withAlpha(star.tint, 0));
  ctx.save();
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(x, y, haloRadius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Core
  ctx.beginPath();
  ctx.arc(x, y, size / 2, 0, Math.PI * 2);
  ctx.fill();

  // Orthogonal spikes
  const len =
    size *
    (LARGE_STAR_SPIKE_MIN_MULTIPLIER + (LARGE_STAR_SPIKE_MAX_MULTIPLIER - LARGE_STAR_SPIKE_MIN_MULTIPLIER) * pulse);
  const width = Math.max(LARGE_STAR_SPIKE_MIN_WIDTH, size * LARGE_STAR_SPIKE_SIZE_SCALE);
  const halfWidth = width / 2;
  ctx.beginPath();
  ctx.moveTo(x - len, y);
  ctx.lineTo(x, y - halfWidth);
  ctx.lineTo(x + len, y);
  ctx.lineTo(x, y + halfWidth);
  ctx.closePath();
  ctx.moveTo(x, y - len);
  ctx.lineTo(x + halfWidth, y);
  ctx.lineTo(x, y + len);
  ctx.lineTo(x - halfWidth, y);
  ctx.closePath();
  ctx.fill();
}
