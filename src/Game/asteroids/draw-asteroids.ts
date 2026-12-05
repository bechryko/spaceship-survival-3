import { GameState } from '../core';
import { between, drawGlow, hslToHex } from '../utils';
import { Asteroid, AsteroidType } from './asteroid';
import { asteroidGlobalConstants } from './asteroid-global-constants';
import { drawAsteroidChristmasLights } from './decoration';
import { drawChristmasBulb } from './level-1';
import { drawActiveAsteroidActivity, drawOpalAsteroid } from './level-2';
import { drawSnowball } from './level-3';

export function drawAsteroids(ctx: CanvasRenderingContext2D, state: GameState): void {
  for (const asteroid of state.asteroids) {
    if (!asteroid.active) {
      continue;
    }

    drawAsteroid(ctx, asteroid, state.statistics.time);
  }

  drawAsteroidEffects(ctx, state.asteroids, state.statistics.time);
}

const CRATER_RIM_WIDTH = 3;

const STARGRAZING_ASTEROID_GLOW_R_MULTIPLIER = 3;
const STARGRAZING_ASTEROID_TAIL_START_COLOR = 'rgba(195, 195, 195, 0.7)';
const STARGRAZING_ASTEROID_TAIL_END_COLOR = 'rgba(255, 255, 255, 0)';
const STARGRAZING_ASTEROID_TAIL_FLICKER = 0.1;
const STARGRAZING_ASTEROID_WARNING_GLOW_COLOR = '#d6d6d6';
const STARGRAZING_ASTEROID_WARNING_GLOW_FLICKER = 0.075;

function drawAsteroid(ctx: CanvasRenderingContext2D, asteroid: Asteroid, time: number): void {
  switch (asteroid.type) {
    case AsteroidType.STARGRAZING:
      {
        const flicker = between(1 - STARGRAZING_ASTEROID_TAIL_FLICKER, 1 + STARGRAZING_ASTEROID_TAIL_FLICKER, {
          floor: false,
          seed: time
        });

        drawTail(
          ctx,
          asteroid.x,
          asteroid.y,
          asteroid.r * 2 * (1 - asteroidGlobalConstants.stargrazingAsteroid.maxReachIn),
          asteroid.r * asteroidGlobalConstants.stargrazingAsteroid.tailLength * flicker,
          STARGRAZING_ASTEROID_TAIL_START_COLOR,
          STARGRAZING_ASTEROID_TAIL_END_COLOR
        );
      }
      break;
    case AsteroidType.CHRISTMAS_SNOWBALL:
      drawSnowball(ctx, asteroid);
      return;
    case AsteroidType.CHRISTMAS_BULB:
      drawChristmasBulb(ctx, asteroid);
      return;
  }

  const { x, y, r, angle, color, shape, craters } = asteroid;
  const { hue, saturation, lightness } = color;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  // Glow, if the asteroid has
  if (asteroid.glow) {
    drawGlow(
      ctx,
      0,
      0,
      asteroid.r * asteroid.glow.radiusMultiplier,
      hslToHex(asteroid.glow.color),
      1,
      1,
      asteroid.r * asteroid.glow.innerRadiusMultiplier
    );
  }

  // Body, with a soft highlight toward the upper left
  const asteroidBodyGradient = ctx.createRadialGradient(-r * 0.35, -r * 0.35, r * 0.1, 0, 0, r);
  asteroidBodyGradient.addColorStop(0, `hsl(${hue} ${saturation}% ${lightness + 14}%)`);
  asteroidBodyGradient.addColorStop(1, `hsl(${hue} ${saturation}% ${lightness - 6}%)`);

  ctx.beginPath();
  shape.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px * r, py * r) : ctx.lineTo(px * r, py * r)));
  ctx.closePath();
  ctx.fillStyle = asteroidBodyGradient;
  ctx.fill();
  ctx.lineJoin = 'round';
  ctx.lineWidth = asteroidGlobalConstants.outlineWidth;
  ctx.strokeStyle = `hsl(${hue} ${saturation}% ${lightness - 16}%)`;
  ctx.stroke();

  // Craters
  for (const crater of craters) {
    ctx.beginPath();
    ctx.arc(crater.x * r, crater.y * r, crater.r * r, 0, Math.PI * 2);
    ctx.fillStyle = `hsl(${hue} ${saturation}% ${lightness - 12}%)`;
    ctx.fill();

    // Lit rim on the lower-right edge of each crater
    ctx.beginPath();
    ctx.arc(crater.x * r, crater.y * r, crater.r * r, -angle, 2.2 - angle);
    ctx.lineWidth = CRATER_RIM_WIDTH;
    ctx.strokeStyle = `hsl(${hue} ${saturation}% ${lightness + 18}%)`;
    ctx.stroke();
  }

  ctx.restore();

  if (asteroid.data.opalState) {
    drawOpalAsteroid(ctx, asteroid);
  }
  if (asteroid.data.christmasLights) {
    drawAsteroidChristmasLights(ctx, asteroid);
  }
  if (asteroid.data.activity) {
    drawActiveAsteroidActivity(ctx, asteroid);
  }
}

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
  startColor: string,
  endColor: string
): void {
  ctx.save();

  // teardropPath(ctx, x, y, width / 2, height, -1);

  ctx.beginPath();
  ctx.moveTo(x - width / 2, y);
  ctx.lineTo(x + width / 2, y);
  ctx.lineTo(x, y - height);
  ctx.closePath();

  const body = ctx.createLinearGradient(x, y, x, y - height);
  body.addColorStop(0, startColor);
  body.addColorStop(1, endColor);
  ctx.fillStyle = body;
  ctx.fill();

  ctx.restore();
}
