import { GAME_HEIGHT, GAME_WIDTH } from 'spaceship-survival-3/Game/hud';
import { between, withAlpha } from 'spaceship-survival-3/Game/utils';

type SnowflakeKind = 'dot' | 'crystal' | 'bokeh';
type SnowfallLayer = 'back' | 'front';

interface Snowflake {
  kind: SnowflakeKind;
  layer: SnowfallLayer;
  x: number;
  y: number;
  radius: number;
  speed: number;
  windFactor: number;
  rotation: number;
  spin: number;
  opacity: number;
}

export interface Snowfall {
  flakes: Snowflake[];
  wind: number;
}

// =====================================================================================
// Constants
// =====================================================================================

const SNOWFLAKE_COUNT = 110;
const SNOWFLAKE_DOT_CHANCE = 0.6;
const SNOWFLAKE_CRYSTAL_CHANCE = 0.32;
// what is left over, 8%, is bokeh

const SNOWFALL_MARGIN = 24;
const SNOWFALL_MAX_WIND = 8;
const SNOWFLAKE_COLOR = '#e8f4ff';
const SNOWFLAKE_BOKEH_COLOR = '#d7eaff';

// =====================================================================================
// Creation
// =====================================================================================

function random(min: number, max: number): number {
  return between(min, max, { floor: false });
}

export function createSnowfall(count: number = SNOWFLAKE_COUNT): Snowfall {
  const flakes: Snowflake[] = [];
  console.log('create');

  for (let i = 0; i < count; i++) {
    const flake = {} as Snowflake;
    resetSnowflake(flake, random(-SNOWFALL_MARGIN, GAME_HEIGHT));
    flakes.push(flake);
  }

  return { flakes, wind: between(-SNOWFALL_MAX_WIND, SNOWFALL_MAX_WIND, { floor: false }) };
}

function resetSnowflake(flake: Snowflake, y: number): void {
  const chance = Math.random();

  flake.x = random(-SNOWFALL_MARGIN, GAME_WIDTH + SNOWFALL_MARGIN);
  flake.y = y;
  flake.rotation = random(0, Math.PI * 2);

  if (chance < SNOWFLAKE_DOT_CHANCE) {
    flake.kind = 'dot';
    flake.layer = 'back';
    flake.radius = random(0.8, 1.8);
    flake.speed = random(22, 42);
    flake.windFactor = 1;
    flake.spin = 0;
    flake.opacity = random(0.35, 0.8);
  } else if (chance < SNOWFLAKE_DOT_CHANCE + SNOWFLAKE_CRYSTAL_CHANCE) {
    flake.kind = 'crystal';
    flake.layer = 'back';
    flake.radius = random(3, 6.5);
    flake.speed = random(28, 52);
    flake.windFactor = 0.8;
    flake.spin = random(-1.2, 1.2);
    flake.opacity = random(0.5, 0.9);
  } else {
    flake.kind = 'bokeh';
    flake.layer = 'front';
    flake.radius = random(8, 16);
    flake.speed = random(55, 90);
    flake.windFactor = 1.4;
    flake.spin = 0;
    flake.opacity = random(0.08, 0.2);
  }
}

// =====================================================================================
// Tick
// =====================================================================================

export function tickSnowfall(snowfall: Snowfall, deltaTime: number): void {
  for (const snowflake of snowfall.flakes) {
    snowflake.y += snowflake.speed * deltaTime;
    snowflake.x += snowfall.wind * snowflake.windFactor * deltaTime;
    snowflake.rotation += snowflake.spin * deltaTime;

    if (snowflake.y - snowflake.radius > GAME_HEIGHT + SNOWFALL_MARGIN) {
      resetSnowflake(snowflake, -snowflake.radius - random(0, SNOWFALL_MARGIN));
    }

    if (snowflake.x < -SNOWFALL_MARGIN) {
      snowflake.x += GAME_WIDTH + SNOWFALL_MARGIN * 2;
    } else if (snowflake.x > GAME_WIDTH + SNOWFALL_MARGIN) {
      snowflake.x -= GAME_WIDTH + SNOWFALL_MARGIN * 2;
    }
  }
}

// =====================================================================================
// Drawing
// =====================================================================================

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
