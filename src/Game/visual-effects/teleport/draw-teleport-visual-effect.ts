import {
  boundingRadius,
  clamp01,
  drawGlow,
  easeOut,
  hash,
  mixColors,
  polygonPath,
  withAlpha
} from 'spaceship-survival-3/Game/utils';
import { visualEffectGlobalConstants } from '../visual-effect-global-constants';
import type { Teleport } from './teleport-visual-effect';

const TELEPORT_WHITE = '#ffffff';
const TELEPORT_WHITENING = 0.6; // how much of the ship's color is replaced by white in the brightest parts

// Departure: the ship is stretched into a streak of light where it left from, and vanishes with a flash and a ring
const DEPARTURE_VANISH_TIME = 0.2;
const DEPARTURE_STRETCH_X = 0.85; // how much it narrows
const DEPARTURE_STRETCH_Y = 4; // how much longer it gets
const DEPARTURE_GLOW_RADIUS = 3; // in ship radii
const DEPARTURE_GLOW_INTENSITY = 0.9;
const DEPARTURE_GLOW_FADE_TIME = 0.35;
const DEPARTURE_RING_LIFETIME = 0.45;
const DEPARTURE_RING_START_DISTANCE = 0.8; // in ship radii
const DEPARTURE_RING_TRAVEL = 2.6; // in ship radii
const DEPARTURE_RING_MAX_WIDTH = 4;
const DEPARTURE_RING_MIN_WIDTH = 0.5;

// Sparks flying out of both the departure and the arrival
const SPARK_COUNT = 8;
const SPARK_TRAVEL = 60;
const SPARK_MIN_LENGTH = 14;
const SPARK_MAX_LENGTH = 26;
const SPARK_WIDTH = 2;

// The beam of light between the two levels, and the echoes of the ship it leaves behind
const BEAM_START_TIME = 0.1;
const BEAM_HEAD_TIME = 0.2; // how long the head of the beam takes to get to the arrival
const BEAM_TAIL_DELAY = 0.1; // how long after the head the tail follows
const BEAM_TAIL_TIME = 0.35;
const BEAM_WIDTH = 7;
const BEAM_SHRINK = 0.6; // how much narrower it gets as the tail catches up
const BEAM_GLOW_WIDTH_RATIO = 3;
const BEAM_GLOW_ALPHA = 0.25;
const ECHO_COUNT = 4;
const ECHO_LIFETIME = 0.25;
const ECHO_ALPHA = 0.5;
const ECHO_WIDTH = 2;

const ARRIVAL_START_TIME = visualEffectGlobalConstants.teleport.arrivalStart;
const ARRIVAL_TIME = 0.45;
const ARRIVAL_PILLAR_HEIGHT = 200;
const ARRIVAL_PILLAR_HALF_WIDTH = 1.2; // in ship radii
const ARRIVAL_PILLAR_GROW_PART = 0.2; // of the arrival
const ARRIVAL_PILLAR_COLLAPSE_START = 0.5; // of the arrival
const ARRIVAL_PILLAR_LAYERS = [
  { widthRatio: 1, alpha: 0.35 },
  { widthRatio: 0.7, alpha: 0.5 },
  { widthRatio: 0.4, alpha: 0.7 }
]; // nested, so the edges of the pillar are soft
const ARRIVAL_PILLAR_CORE_ALPHA = 0.9;
const ARRIVAL_PILLAR_CORE_WIDTH_RATIO = 0.3;
const ARRIVAL_SILHOUETTE_GROWTH = 0.25;
const ARRIVAL_SILHOUETTE_ALPHA = 0.9;
const ARRIVAL_RING_COUNT = 2;
const ARRIVAL_RING_DELAY = 0.12; // of the arrival
const ARRIVAL_RING_LIFETIME = 0.6; // of the arrival
const ARRIVAL_RING_START_DISTANCE = 2.8; // in ship radii
const ARRIVAL_RING_END_DISTANCE = 1; // in ship radii
const ARRIVAL_RING_WIDTH = 2.5;
const ARRIVAL_RING_FADE_IN_RATE = 5;
const ARRIVAL_BURST_START = 0.55; // of the arrival
const ARRIVAL_BURST_GLOW_RADIUS = 2.4; // in ship radii
const ARRIVAL_BURST_GLOW_INTENSITY = 0.8;
const ARRIVAL_BURST_RING_START_DISTANCE = 1.1; // in ship radii
const ARRIVAL_BURST_RING_TRAVEL = 1.9; // in ship radii
const ARRIVAL_BURST_RING_MAX_WIDTH = 3;
const ARRIVAL_BURST_RING_MIN_WIDTH = 0.5;

export function drawTeleport(ctx: CanvasRenderingContext2D, teleport: Teleport): void {
  const { owner } = teleport;
  const radius = boundingRadius(owner.shape.hull);
  const bright = mixColors(owner.color, TELEPORT_WHITE, TELEPORT_WHITENING);

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  drawDeparture(ctx, teleport, radius, bright);
  drawBeam(ctx, teleport, bright);
  drawEchoes(ctx, teleport, bright);
  drawArrival(ctx, teleport, radius, bright);

  ctx.restore();
}

function drawDeparture(ctx: CanvasRenderingContext2D, teleport: Teleport, shipRadius: number, bright: string): void {
  const { age, fromX, fromY, owner } = teleport;

  ctx.save();
  ctx.translate(fromX, fromY);

  // The ship stretching into a streak, faster and faster
  if (age < DEPARTURE_VANISH_TIME) {
    const t = age / DEPARTURE_VANISH_TIME;
    const stretch = t * t;

    ctx.save();
    ctx.scale(1 - DEPARTURE_STRETCH_X * stretch, 1 + DEPARTURE_STRETCH_Y * stretch);
    ctx.beginPath();
    polygonPath(ctx, owner.shape.hull);
    ctx.closePath();
    ctx.fillStyle = withAlpha(mixColors(owner.color, bright, t), 1 - t * t * 0.5);
    ctx.fill();
    ctx.restore();
  }

  // The flash of it vanishing
  const flashT = (age - DEPARTURE_VANISH_TIME) / DEPARTURE_GLOW_FADE_TIME;
  if (flashT >= 0 && flashT < 1) {
    drawGlow(ctx, 0, 0, shipRadius * DEPARTURE_GLOW_RADIUS, bright, DEPARTURE_GLOW_INTENSITY * (1 - flashT) ** 2);
  }

  // The ring and the sparks it leaves behind
  const burstT = (age - DEPARTURE_VANISH_TIME) / DEPARTURE_RING_LIFETIME;
  if (burstT >= 0 && burstT < 1) {
    drawRing(
      ctx,
      shipRadius * (DEPARTURE_RING_START_DISTANCE + DEPARTURE_RING_TRAVEL * easeOut(burstT)),
      DEPARTURE_RING_MIN_WIDTH + (DEPARTURE_RING_MAX_WIDTH - DEPARTURE_RING_MIN_WIDTH) * (1 - burstT),
      withAlpha(bright, 1 - burstT)
    );
    drawSparks(ctx, burstT, shipRadius, bright, 0);
  }

  ctx.restore();
}

function drawBeam(ctx: CanvasRenderingContext2D, teleport: Teleport, bright: string): void {
  const { age, fromX, fromY, owner } = teleport;

  const headT = clamp01((age - BEAM_START_TIME) / BEAM_HEAD_TIME) ** 2;
  const tailT = easeOut(clamp01((age - BEAM_START_TIME - BEAM_TAIL_DELAY) / BEAM_TAIL_TIME));
  if (headT <= 0 || tailT >= 1) {
    return;
  }

  const [headX, headY] = [fromX + (owner.x - fromX) * headT, fromY + (owner.y - fromY) * headT];
  const [tailX, tailY] = [fromX + (owner.x - fromX) * tailT, fromY + (owner.y - fromY) * tailT];
  if (Math.hypot(headX - tailX, headY - tailY) < 1) {
    return;
  }

  const alpha = 1 - tailT;
  const gradient = ctx.createLinearGradient(tailX, tailY, headX, headY);
  gradient.addColorStop(0, withAlpha(owner.color, 0));
  gradient.addColorStop(0.6, withAlpha(owner.color, alpha));
  gradient.addColorStop(1, withAlpha(bright, alpha));

  ctx.beginPath();
  ctx.moveTo(tailX, tailY);
  ctx.lineTo(headX, headY);
  ctx.strokeStyle = gradient;
  ctx.globalAlpha = BEAM_GLOW_ALPHA;
  ctx.lineWidth = BEAM_WIDTH * BEAM_GLOW_WIDTH_RATIO * (1 - BEAM_SHRINK * tailT);
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.lineWidth = BEAM_WIDTH * (1 - BEAM_SHRINK * tailT);
  ctx.stroke();
}

/** Outlines of the ship, lit up one after the other as the beam passes them. */
function drawEchoes(ctx: CanvasRenderingContext2D, teleport: Teleport, bright: string): void {
  const { age, fromX, fromY, owner } = teleport;

  for (let i = 1; i <= ECHO_COUNT; i++) {
    const progress = i / (ECHO_COUNT + 1);
    const passedFor = age - (BEAM_START_TIME + BEAM_HEAD_TIME * Math.sqrt(progress));
    if (passedFor < 0 || passedFor > ECHO_LIFETIME) {
      continue;
    }

    ctx.save();
    ctx.translate(fromX + (owner.x - fromX) * progress, fromY + (owner.y - fromY) * progress);
    ctx.beginPath();
    polygonPath(ctx, owner.shape.hull);
    ctx.closePath();
    ctx.lineWidth = ECHO_WIDTH;
    ctx.strokeStyle = withAlpha(bright, (1 - passedFor / ECHO_LIFETIME) * ECHO_ALPHA);
    ctx.stroke();
    ctx.restore();
  }
}

function drawArrival(ctx: CanvasRenderingContext2D, teleport: Teleport, shipRadius: number, bright: string): void {
  const { owner } = teleport;
  const t = clamp01((teleport.age - ARRIVAL_START_TIME) / ARRIVAL_TIME);
  if (teleport.age < ARRIVAL_START_TIME) {
    return;
  }

  ctx.save();
  ctx.translate(owner.x, owner.y);

  // The pillar of light the ship is beamed in with, narrowing until it is gone
  const grow = easeOut(clamp01(t / ARRIVAL_PILLAR_GROW_PART));
  const collapse = 1 - clamp01((t - ARRIVAL_PILLAR_COLLAPSE_START) / (1 - ARRIVAL_PILLAR_COLLAPSE_START)) ** 2;
  const halfWidth = shipRadius * ARRIVAL_PILLAR_HALF_WIDTH * grow * collapse;
  if (halfWidth > 0.3) {
    for (const { widthRatio, alpha } of ARRIVAL_PILLAR_LAYERS) {
      const layerHalfWidth = halfWidth * widthRatio;
      const pillar = ctx.createLinearGradient(0, -ARRIVAL_PILLAR_HEIGHT, 0, shipRadius * 0.5);
      pillar.addColorStop(0, withAlpha(owner.color, 0));
      pillar.addColorStop(1, withAlpha(bright, alpha * collapse));
      ctx.fillStyle = pillar;
      ctx.fillRect(
        -layerHalfWidth,
        -ARRIVAL_PILLAR_HEIGHT,
        layerHalfWidth * 2,
        ARRIVAL_PILLAR_HEIGHT + shipRadius * 0.5
      );
    }

    const coreHalfWidth = halfWidth * ARRIVAL_PILLAR_CORE_WIDTH_RATIO;
    ctx.fillStyle = withAlpha(TELEPORT_WHITE, ARRIVAL_PILLAR_CORE_ALPHA * collapse);
    ctx.fillRect(-coreHalfWidth, -ARRIVAL_PILLAR_HEIGHT * 0.5, coreHalfWidth * 2, ARRIVAL_PILLAR_HEIGHT * 0.5);
  }

  // The ship flashing white as it appears
  const silhouetteScale = 1 + ARRIVAL_SILHOUETTE_GROWTH * (1 - t);
  ctx.save();
  ctx.scale(silhouetteScale, silhouetteScale);
  ctx.beginPath();
  polygonPath(ctx, owner.shape.hull);
  ctx.closePath();
  ctx.fillStyle = withAlpha(TELEPORT_WHITE, ARRIVAL_SILHOUETTE_ALPHA * (1 - t) ** 2);
  ctx.fill();
  ctx.restore();

  // Rings pulled onto the ship
  for (let i = 0; i < ARRIVAL_RING_COUNT; i++) {
    const ringT = (t - i * ARRIVAL_RING_DELAY) / ARRIVAL_RING_LIFETIME;
    if (ringT <= 0 || ringT >= 1) {
      continue;
    }

    const distance =
      ARRIVAL_RING_START_DISTANCE + (ARRIVAL_RING_END_DISTANCE - ARRIVAL_RING_START_DISTANCE) * ringT * ringT;
    drawRing(
      ctx,
      shipRadius * distance,
      ARRIVAL_RING_WIDTH,
      withAlpha(owner.color, clamp01(ringT * ARRIVAL_RING_FADE_IN_RATE) * (1 - ringT ** 3))
    );
  }

  // The ship settling, with one last ring and sparks
  const burstT = (t - ARRIVAL_BURST_START) / (1 - ARRIVAL_BURST_START);
  if (burstT > 0) {
    drawGlow(
      ctx,
      0,
      0,
      shipRadius * ARRIVAL_BURST_GLOW_RADIUS,
      bright,
      ARRIVAL_BURST_GLOW_INTENSITY * (1 - burstT) ** 1.5
    );
    drawRing(
      ctx,
      shipRadius * (ARRIVAL_BURST_RING_START_DISTANCE + ARRIVAL_BURST_RING_TRAVEL * easeOut(burstT)),
      ARRIVAL_BURST_RING_MIN_WIDTH + (ARRIVAL_BURST_RING_MAX_WIDTH - ARRIVAL_BURST_RING_MIN_WIDTH) * (1 - burstT),
      withAlpha(bright, 1 - burstT)
    );
    drawSparks(ctx, burstT, shipRadius, bright, 1);
  }

  ctx.restore();
}

function drawRing(ctx: CanvasRenderingContext2D, radius: number, width: number, color: string): void {
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.lineWidth = width;
  ctx.strokeStyle = color;
  ctx.stroke();
}

function drawSparks(ctx: CanvasRenderingContext2D, t: number, shipRadius: number, color: string, seed: number): void {
  ctx.lineWidth = SPARK_WIDTH;
  ctx.strokeStyle = withAlpha(color, 1 - t);
  ctx.beginPath();

  for (let i = 0; i < SPARK_COUNT; i++) {
    const angle = (i / SPARK_COUNT) * Math.PI * 2 + hash(i * 4.7 + seed * 31) * 0.8;
    const length = (SPARK_MIN_LENGTH + (SPARK_MAX_LENGTH - SPARK_MIN_LENGTH) * hash(i * 2.3 + seed)) * (1 - t);
    const distance = shipRadius + SPARK_TRAVEL * easeOut(t) * (0.7 + 0.6 * hash(i * 1.9 + seed));

    ctx.moveTo(Math.cos(angle) * distance, Math.sin(angle) * distance);
    ctx.lineTo(Math.cos(angle) * (distance + length), Math.sin(angle) * (distance + length));
  }

  ctx.stroke();
}
