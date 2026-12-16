import type { Point } from 'spaceship-survival-3/Game/models';
import { hash, polygonPath, withAlpha } from 'spaceship-survival-3/Game/utils';
import { entityGlobalConstants } from '../entity-global-constants';
import type { ElectricStrike, Overcharge } from './overcharge-entity';

const COIL_OVERCHARGE_STRIKE_DURATION = 0.4;
const COIL_OVERCHARGE_BOLT_FLICKER_RATE = 28; // changes of variant per second

const COIL_OVERCHARGE_AURA_RADIUS = 36;
const COIL_OVERCHARGE_AURA_MAX_ARCS = 10;
const COIL_OVERCHARGE_AURA_MAX_SPARKS = 15;
const COIL_OVERCHARGE_AURA_FLICKER_RATE = 20;
const COIL_OVERCHARGE_COLOR = '#a888ff';

export function drawOvercharge(ctx: CanvasRenderingContext2D, overcharge: Overcharge): void {
  for (const strike of overcharge.strikes) {
    drawStrike(ctx, strike);
  }

  if (overcharge.owner.alive) {
    drawAura(ctx, overcharge);
  }
}

function drawStrike(ctx: CanvasRenderingContext2D, strike: ElectricStrike): void {
  const t = strike.age / COIL_OVERCHARGE_STRIKE_DURATION;
  const alpha = (1 - t) ** 1.2;
  const variant = strike.variants[Math.floor(strike.age * COIL_OVERCHARGE_BOLT_FLICKER_RATE) % strike.variants.length];

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  for (const [width, layerAlpha, color] of [
    [11, 0.28, COIL_OVERCHARGE_COLOR],
    [4.5, 0.65, '#bef0ff'],
    [1.8, 1, '#ffffff']
  ] as const) {
    ctx.strokeStyle = withAlpha(color, layerAlpha * alpha);
    ctx.lineWidth = width;
    ctx.beginPath();
    polygonPath(ctx, variant.main);
    ctx.stroke();

    ctx.lineWidth = width * 0.45;
    for (const branch of variant.branches) {
      ctx.beginPath();
      polygonPath(ctx, branch);
      ctx.stroke();
    }
  }

  // The flash where it hit
  const [x, y] = strike.target;
  const radius = 26 + 34 * t;
  const flash = ctx.createRadialGradient(x, y, 0, x, y, radius);
  flash.addColorStop(0, withAlpha('#ffffff', 0.9 * alpha));
  flash.addColorStop(0.4, withAlpha(COIL_OVERCHARGE_COLOR, 0.5 * alpha));
  flash.addColorStop(1, withAlpha(COIL_OVERCHARGE_COLOR, 0));
  ctx.fillStyle = flash;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawAura(ctx: CanvasRenderingContext2D, overcharge: Overcharge): void {
  const { x, y } = overcharge.owner;
  const charged = Math.min(1, overcharge.charge / entityGlobalConstants.overcharge.maxCharge);
  if (charged <= 0.01) {
    return;
  }

  const frame = Math.floor(overcharge.animation * COIL_OVERCHARGE_AURA_FLICKER_RATE);
  const radius = COIL_OVERCHARGE_AURA_RADIUS;

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // A faint glow around the ship, stronger and pulsing when it is nearly ready
  const pulse = 0.8 + 0.2 * Math.sin(overcharge.animation * 14);
  const glow = ctx.createRadialGradient(x, y, radius * 0.5, x, y, radius * 2);
  glow.addColorStop(0, withAlpha(COIL_OVERCHARGE_COLOR, 0.2 * charged ** 1.5 * pulse));
  glow.addColorStop(1, withAlpha(COIL_OVERCHARGE_COLOR, 0));
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, radius * 2, 0, Math.PI * 2);
  ctx.fill();

  // Little lightning arcs crawling out from the ship: more, and longer, as the charge grows
  const arcCount = Math.ceil(charged * COIL_OVERCHARGE_AURA_MAX_ARCS);
  for (let i = 0; i < arcCount; i++) {
    const seed = frame * 31 + i * 7;
    const startAngle = hash(seed) * Math.PI * 2;
    const length = radius * (0.3 + 0.55 * charged * hash(seed + 1) + 0.25 * hash(seed + 2));
    const from: Point = [x + Math.cos(startAngle) * radius * 0.85, y + Math.sin(startAngle) * radius * 0.85];
    // It leaves at a slant, so that it wanders along the hull rather than straight out
    const outAngle = startAngle + (hash(seed + 3) - 0.5) * 1.6;
    const to: Point = [from[0] + Math.cos(outAngle) * length, from[1] + Math.sin(outAngle) * length];
    const arc = createArcPoints(from, to, seed);

    ctx.strokeStyle = withAlpha(COIL_OVERCHARGE_COLOR, 0.45 * (0.4 + 0.6 * charged));
    ctx.lineWidth = 3;
    ctx.beginPath();
    polygonPath(ctx, arc);
    ctx.stroke();

    ctx.strokeStyle = `rgba(255, 255, 255, ${0.5 + 0.4 * charged})`;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    polygonPath(ctx, arc);
    ctx.stroke();
  }

  // Sparks: tiny bright specks with a short streak, more of them as it charges
  const sparkCount = Math.ceil(charged * COIL_OVERCHARGE_AURA_MAX_SPARKS);
  for (let i = 0; i < sparkCount; i++) {
    const seed = frame * 17 + i * 13 + 5;
    const angle = hash(seed) * Math.PI * 2;
    const distance = radius * (0.75 + 0.9 * hash(seed + 1));
    const sparkX = x + Math.cos(angle) * distance;
    const sparkY = y + Math.sin(angle) * distance;
    const flyAngle = hash(seed + 2) * Math.PI * 2;
    const streak = 2 + 5 * hash(seed + 3);

    ctx.strokeStyle = `rgba(255, 255, 255, ${0.5 + 0.5 * hash(seed + 4)})`;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(sparkX, sparkY);
    ctx.lineTo(sparkX + Math.cos(flyAngle) * streak, sparkY + Math.sin(flyAngle) * streak);
    ctx.stroke();
  }

  ctx.restore();
}

function createArcPoints(from: Point, to: Point, seed: number): Point[] {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1;
  const normalX = -(to[1] - from[1]) / length;
  const normalY = (to[0] - from[0]) / length;
  const points: Point[] = [from];
  const steps = 5;

  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const wander = (hash(seed + i * 3.3) - 0.5) * length * 0.45;
    points.push([
      from[0] + (to[0] - from[0]) * t + normalX * wander,
      from[1] + (to[1] - from[1]) * t + normalY * wander
    ]);
  }
  points.push(to);

  return points;
}
