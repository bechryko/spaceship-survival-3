import type { GameState } from '../core';
import { setHUDFont } from '../core/hud/hud-drawing-utils';
import { EntityType, type ScienceProbe } from '../entities';
import { between, drawGlow, hslToHex, polygonPath, withAlpha } from '../utils';
import { type Asteroid, AsteroidType } from './asteroid';
import { asteroidGlobalConstants } from './asteroid-global-constants';
import { getAsteroidPolygon } from './asteroid-utils';
import { drawAsteroidChristmasLights } from './decoration';
import { drawChristmasBulb } from './level-1';
import { drawActiveAsteroidActivity, drawOpalAsteroid } from './level-2';
import { drawSnowball } from './level-3';

export function drawAsteroids(ctx: CanvasRenderingContext2D, state: GameState): void {
  for (const asteroid of state.asteroids) {
    if (!asteroid.active) {
      continue;
    }

    drawAsteroid(ctx, asteroid, state);
  }

  drawAsteroidEffects(ctx, state.asteroids, state.statistics.time);
}

const CRATER_RIM_WIDTH = 3;
const CRATER_RIM_START_ANGLE = -0.2;
const CRATER_RIM_END_ANGLE = 2.1;

const ASTEROID_SPEED_TAIL_THRESHOLD = 1000;
const ASTEROID_SPEED_TAIL_MIN_LENGTH = 5;
const ASTEROID_SPEED_TAIL_FLICKER = 0.05;
const ASTEROID_SPEED_TAIL_START_COLOR = withAlpha('#c3c3c3', 0.7);
const ASTEROID_SPEED_TAIL_END_COLOR = withAlpha('#ffffff', 0);

function drawAsteroid(ctx: CanvasRenderingContext2D, asteroid: Asteroid, state: GameState): void {
  const time = state.statistics.time;

  switch (asteroid.type) {
    case AsteroidType.CHRISTMAS_SNOWBALL:
      drawSnowball(ctx, asteroid);
      return;
    case AsteroidType.CHRISTMAS_BULB:
      drawChristmasBulb(ctx, asteroid);
      return;
  }

  const { x, y, r, color, craters } = asteroid;
  const { hue, saturation, lightness } = color;

  const speed = Math.hypot(asteroid.velocity, asteroid.velocityHorizontal);
  if (speed >= ASTEROID_SPEED_TAIL_THRESHOLD) {
    const flicker = between(1 - ASTEROID_SPEED_TAIL_FLICKER, 1 + ASTEROID_SPEED_TAIL_FLICKER, {
      floor: false,
      seed: time
    });

    drawTail(
      ctx,
      asteroid.x,
      asteroid.y,
      asteroid.r * 2 * (1 - asteroidGlobalConstants.stargrazingAsteroid.maxReachIn),
      asteroid.r * ((ASTEROID_SPEED_TAIL_MIN_LENGTH / ASTEROID_SPEED_TAIL_THRESHOLD) * speed) * flicker,
      Math.atan2(-asteroid.velocity, asteroid.velocityHorizontal)
    );
  }

  ctx.save();
  // Glow, if the asteroid has
  if (asteroid.glow) {
    drawGlow(
      ctx,
      asteroid.x,
      asteroid.y,
      asteroid.r * asteroid.glow.radiusMultiplier,
      hslToHex(asteroid.glow.color),
      1,
      1,
      asteroid.r * asteroid.glow.innerRadiusMultiplier
    );
  }

  // Body, with a soft highlight toward the upper left
  const asteroidBodyGradient = ctx.createRadialGradient(
    asteroid.x - r * 0.35,
    asteroid.y - r * 0.35,
    r * 0.1,
    asteroid.x,
    asteroid.y,
    r
  );
  asteroidBodyGradient.addColorStop(0, `hsl(${hue} ${saturation}% ${lightness + 14}%)`);
  asteroidBodyGradient.addColorStop(1, `hsl(${hue} ${saturation}% ${lightness - 6}%)`);

  ctx.beginPath();
  polygonPath(ctx, getAsteroidPolygon(asteroid));
  ctx.closePath();
  ctx.fillStyle = asteroidBodyGradient;
  ctx.fill();
  ctx.lineJoin = 'round';
  ctx.lineWidth = asteroidGlobalConstants.outlineWidth;
  ctx.strokeStyle = `hsl(${hue} ${saturation}% ${lightness - 16}%)`;
  ctx.stroke();

  ctx.clip();
  // Craters
  for (const crater of craters) {
    ctx.beginPath();
    ctx.arc(x + crater.x, y + crater.y, crater.r, 0, Math.PI * 2);
    ctx.fillStyle = `hsl(${hue} ${saturation}% ${lightness - 12}%)`;
    ctx.fill();

    // Lit rim on the lower-right edge of each crater
    ctx.beginPath();
    ctx.arc(x + crater.x, y + crater.y, crater.r, CRATER_RIM_START_ANGLE, CRATER_RIM_END_ANGLE);
    ctx.lineWidth = CRATER_RIM_WIDTH;
    ctx.strokeStyle = `hsl(${hue} ${saturation}% ${lightness + 18}%)`;
    ctx.stroke();
  }

  ctx.restore();

  if (asteroid.type === AsteroidType.OPAL) {
    drawOpalAsteroid(ctx, asteroid);
  }
  if (asteroid.data.activity) {
    drawActiveAsteroidActivity(ctx, asteroid);
  }
  if (asteroid.data.christmasLights) {
    drawAsteroidChristmasLights(ctx, asteroid);
  }

  if (state.debug.asteroidDebug) {
    drawAsteroidDebug(ctx, asteroid, state);
  }
}

const STARGRAZING_ASTEROID_GLOW_R_MULTIPLIER = 3;
const STARGRAZING_ASTEROID_WARNING_GLOW_COLOR = '#d6d6d6';
const STARGRAZING_ASTEROID_WARNING_GLOW_FLICKER = 0.075;

function drawAsteroidEffects(ctx: CanvasRenderingContext2D, asteroids: Asteroid[], time: number): void {
  for (const asteroid of asteroids) {
    if (!asteroid.active) {
      continue;
    }

    switch (asteroid.type) {
      case AsteroidType.STARGRAZING:
        // Stargrazing asteroid warning glow
        if (asteroid.y < -asteroid.r) {
          const distance = -asteroid.y - asteroid.r;
          const maxDistance =
            asteroidGlobalConstants.stargrazingAsteroid.speed * asteroidGlobalConstants.stargrazingAsteroid.delay;

          const flicker = between(
            1 - STARGRAZING_ASTEROID_WARNING_GLOW_FLICKER,
            1 + STARGRAZING_ASTEROID_WARNING_GLOW_FLICKER,
            {
              floor: false,
              seed: time
            }
          );
          const glowR = (1 - distance / maxDistance) * asteroid.r * STARGRAZING_ASTEROID_GLOW_R_MULTIPLIER * flicker;
          drawGlow(ctx, asteroid.x, -asteroid.r / 2, glowR, STARGRAZING_ASTEROID_WARNING_GLOW_COLOR);
        }
    }
  }
}

function drawTail(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  rotation: number
): void {
  ctx.save();

  ctx.translate(x, y);
  ctx.rotate(rotation + Math.PI / 2);

  ctx.beginPath();
  ctx.moveTo(-width / 2, 0);
  ctx.lineTo(+width / 2, 0);
  ctx.lineTo(0, -height);
  ctx.closePath();

  const body = ctx.createLinearGradient(0, 0, 0, -height);
  body.addColorStop(0, ASTEROID_SPEED_TAIL_START_COLOR);
  body.addColorStop(1, ASTEROID_SPEED_TAIL_END_COLOR);
  ctx.fillStyle = body;
  ctx.fill();

  ctx.restore();
}

const ASTEROID_DEBUG_FONT_SIZE = 12;
const ASTEROID_DEBUG_FONT_WEIGHT = 600;
const ASTEROID_DEBUG_LINE_GAP = 14;
const ASTEROID_DEBUG_COLOR = '#ffffff';
const ASTEROID_DEBUG_OUTLINE_COLOR = withAlpha('#ffffff', 0.2);
const ASTEROID_DEBUG_INDICATOR_COLOR = '#ffffff';
const ASTEROID_DEBUG_MOVEMENT_DIRECTION_INDICATOR_R = 30;
const ASTEROID_DEBUG_INDICATOR_LINE_WIDTH = 1;

function drawAsteroidDebug(ctx: CanvasRenderingContext2D, asteroid: Asteroid, state: GameState): void {
  const { data, scan, sizeLevel } = asteroid;
  const targetingProbes = state.entities.filter(
    e => e.active && e.type === EntityType.SCIENCE_PROBE && e.target === asteroid
  ) as ScienceProbe[];
  const debugLines = [
    asteroid.type,
    `${asteroid.velocity.toFixed(1)} / ${asteroid.velocityHorizontal.toFixed(1)}`,
    data.iceShardBreakOffTimer && `iceShardBreakOffTimer: ${data.iceShardBreakOffTimer.toFixed(1)} s`,
    scan && `scan: ${scan.toFixed(1)}`,
    `size: ${sizeLevel}`,
    data.activity && `next activity toggle: ${(data.activity.duration - data.activity.age).toFixed(1)} s`,
    targetingProbes.length && `targeted by ${targetingProbes.length} science probes`
  ].filter(Boolean) as string[];

  const x = asteroid.x;
  const y = asteroid.y - (debugLines.length / 2) * ASTEROID_DEBUG_LINE_GAP;

  ctx.save();

  setHUDFont(ctx, ASTEROID_DEBUG_FONT_WEIGHT, ASTEROID_DEBUG_FONT_SIZE);
  ctx.fillStyle = ASTEROID_DEBUG_COLOR;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  debugLines.forEach((line, index) => {
    ctx.fillText(line, x, y + ASTEROID_DEBUG_LINE_GAP * index);
  });

  // Outline
  ctx.beginPath();
  ctx.strokeStyle = ASTEROID_DEBUG_OUTLINE_COLOR;
  ctx.arc(asteroid.x, asteroid.y, asteroid.r, 0, Math.PI * 2);
  ctx.stroke();

  // Direction indicator
  const magnitude = Math.sqrt(asteroid.velocityHorizontal ** 2 + asteroid.velocity ** 2);
  const cos = asteroid.velocityHorizontal / magnitude;
  const sin = asteroid.velocity / magnitude;

  ctx.beginPath();
  ctx.strokeStyle = ASTEROID_DEBUG_INDICATOR_COLOR;
  ctx.lineWidth = ASTEROID_DEBUG_INDICATOR_LINE_WIDTH;
  ctx.moveTo(asteroid.x + asteroid.r * cos, asteroid.y + asteroid.r * sin);
  ctx.lineTo(
    asteroid.x + (asteroid.r + ASTEROID_DEBUG_MOVEMENT_DIRECTION_INDICATOR_R) * cos,
    asteroid.y + (asteroid.r + ASTEROID_DEBUG_MOVEMENT_DIRECTION_INDICATOR_R) * sin
  );
  ctx.stroke();

  // Probe targeting
  targetingProbes.forEach(probe => {
    ctx.beginPath();
    ctx.strokeStyle = ASTEROID_DEBUG_INDICATOR_COLOR;
    ctx.lineWidth = ASTEROID_DEBUG_INDICATOR_LINE_WIDTH;
    ctx.moveTo(probe.x, probe.y);
    ctx.lineTo(asteroid.x, asteroid.y);
    ctx.stroke();
  });

  ctx.restore();
}
