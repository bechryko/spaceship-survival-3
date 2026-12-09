import { GAME_HEIGHT, GAME_WIDTH } from 'spaceship-survival-3/Game/game-size';
import { Circle, Polygon } from 'spaceship-survival-3/Game/models';
import { between, clamp, hash, randomAngle } from 'spaceship-survival-3/Game/utils';
import { Asteroid, OpalState, OpalVeinSegment } from '../asteroid';
import { distanceToOutline } from '../asteroid-utils';

// =====================================================================================
// Constants
// =====================================================================================

const OPAL_QUIET_MIN_TIME = 0.5;
const OPAL_QUIET_MAX_TIME = 1.5;
const OPAL_GLINT_TIME = 0.7; // the warning: its veins flare up
const OPAL_SHINE_TIME = 2;
const OPAL_SHINE_FLICKER_OPACITY = 0.05;
const OPAL_SHINE_FLICKER_INTERVAL = 0.67;
const OPAL_SHINE_MAX_COUNT = 12;
const OPAL_SHINE_FADE_IN = 0.25;
const OPAL_SHINE_FADE_OUT = 0.7;

/** Veins. Lengths and widths are in unit space, where 1 is the asteroid's radius. */
const OPAL_MIN_VEINS = 4;
const OPAL_MAX_VEINS = 6;
const OPAL_VEIN_MIN_SEGMENT_LENGTH = 0.3;
const OPAL_VEIN_MAX_SEGMENT_LENGTH = 0.6;
const OPAL_VEIN_MAX_SEGMENTS = 4; // the most pieces one vein can have before it stops
const OPAL_VEIN_MAX_TURN = Math.PI / 2; // how far, in radians, a vein can change direction where two pieces meet
const OPAL_VEIN_START_ATTEMPTS = 10;
const OPAL_VEIN_DIRECTION_ATTEMPTS = 8; // how many directions a piece tries before the vein gives up
const OPAL_VEIN_MIN_VISIBLE_LENGTH = 0.03; // a piece shorter than this isn't worth drawing

/** How far veins stay away from craters: the crater's radius times the clearance, plus the padding. */
const OPAL_VEIN_CRATER_CLEARANCE = 1.25;
const OPAL_VEIN_CRATER_PADDING = 0.03;

/** Branching. */
const OPAL_VEIN_BRANCH_CHANCE = 0.35; // for each place two pieces meet
const OPAL_VEIN_MAX_BRANCH_DEPTH = 2; // a branch can have branches, down to this many levels
const OPAL_VEIN_BRANCH_MIN_ANGLE = Math.PI / 8; // how far a branch leaves the vein it grows from, in radians
const OPAL_VEIN_BRANCH_MAX_ANGLE = Math.PI / 2;
const OPAL_VEIN_BRANCH_MAX_SEGMENTS = 3;
const OPAL_VEIN_BRANCH_LENGTH_FACTOR = 0.75; // each level of branching has pieces this much shorter...
const OPAL_VEIN_BRANCH_WIDTH_FACTOR = 0.75; // ...and this much thinner

/** How veins look. */
const OPAL_VEIN_WIDTH = 0.015;
const OPAL_VEIN_COLOR_STOP_COUNT = 16; // colors in the gradient along each piece
const OPAL_VEIN_HUE_PER_DISTANCE = 220; // degrees of hue per unit of length along a vein
const OPAL_VEIN_HUE_SPEED = 45; // degrees of hue per second that the colors slide along the veins
/** The shine's spots, from the biggest to the smallest: how far along the line through the screen's centre they are, and their size relative to the asteroid's radius. */
const OPAL_SHINE_SPOTS = [
  { distance: 0.55, size: 1.75 },
  { distance: 1.05, size: 1.35 },
  { distance: 1.6, size: 1.05 }
];
const OPAL_SHINE_SPREAD = 170; // how far the spots are scattered sideways, so they don't all sit on one line
const OPAL_SHINE_MAX_OPACITY = 0.99;

// =====================================================================================
// Creation
// =====================================================================================

export function createOpalVeins(shape: Polygon, craters: readonly Circle[]): OpalVeinSegment[] {
  const segments: OpalVeinSegment[] = [];
  const count = between(OPAL_MIN_VEINS, OPAL_MAX_VEINS);

  for (let i = 0; i < count; i++) {
    for (let attempt = 0; attempt < OPAL_VEIN_START_ATTEMPTS; attempt++) {
      const edgeAngle = randomAngle();
      const edge = distanceToOutline(shape, 0, 0, Math.cos(edgeAngle), Math.sin(edgeAngle));
      const distanceFromCenter = Number.isFinite(edge) ? edge : 1;
      const x = Math.cos(edgeAngle) * distanceFromCenter;
      const y = Math.sin(edgeAngle) * distanceFromCenter;
      if (isNearCrater(craters, x, y)) continue;

      const piecesBefore = segments.length;
      growVein(segments, shape, craters, {
        x,
        y,
        angle: edgeAngle + Math.PI + between(-0.6, 0.6, { floor: false }), // inward, across the rock
        distance: 0,
        depth: 0,
        hueOffset: between(0, 360, { includeMax: false }),
        phase: randomAngle()
      });

      // A vein that couldn't get started, because craters were in the way in every direction, doesn't count: try another start
      if (segments.length > piecesBefore) {
        break;
      }
    }
  }

  return segments;
}

function isNearCrater(craters: readonly Circle[], x: number, y: number): boolean {
  return craters.some(
    crater => Math.hypot(x - crater.x, y - crater.y) <= crater.r * OPAL_VEIN_CRATER_CLEARANCE + OPAL_VEIN_CRATER_PADDING
  );
}

function crossesCrater(craters: readonly Circle[], x1: number, y1: number, x2: number, y2: number): boolean {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lengthSquared = dx * dx + dy * dy;

  return craters.some(crater => {
    const t = lengthSquared === 0 ? 0 : clamp(((crater.x - x1) * dx + (crater.y - y1) * dy) / lengthSquared, 0, 1);
    const distance = Math.hypot(x1 + dx * t - crater.x, y1 + dy * t - crater.y);
    return distance <= crater.r * OPAL_VEIN_CRATER_CLEARANCE + OPAL_VEIN_CRATER_PADDING;
  });
}

interface VeinGrowth {
  x: number;
  y: number;
  angle: number;
  distance: number;
  depth: number;
  hueOffset: number;
  phase: number;
}

/**
 * Grows a vein from a point as a chain of straight pieces, each a random length and turning a little where it meets
 * the last. A piece never crosses a crater: if one would, it tries other directions, and the vein ends if none works.
 * A vein ends where it reaches the edge of the rock. Where two pieces meet it can also branch off to one side.
 */
function growVein(segments: OpalVeinSegment[], shape: Polygon, craters: readonly Circle[], growth: VeinGrowth): void {
  const maxSegments = growth.depth === 0 ? OPAL_VEIN_MAX_SEGMENTS : OPAL_VEIN_BRANCH_MAX_SEGMENTS;
  const lengthScale = OPAL_VEIN_BRANCH_LENGTH_FACTOR ** growth.depth;
  const width = OPAL_VEIN_BRANCH_WIDTH_FACTOR ** growth.depth;
  let { x, y, angle, distance } = growth;

  for (let piece = 0; piece < maxSegments; piece++) {
    let next: { x: number; y: number; angle: number; length: number; reachedEdge: boolean } | null = null;

    for (let attempt = 0; attempt < OPAL_VEIN_DIRECTION_ATTEMPTS && !next; attempt++) {
      // The first try carries straight on from where the vein is heading
      const candidateAngle =
        attempt === 0 && piece === 0
          ? angle
          : angle + between(-OPAL_VEIN_MAX_TURN, OPAL_VEIN_MAX_TURN, { floor: false });
      const directionX = Math.cos(candidateAngle);
      const directionY = Math.sin(candidateAngle);

      let length = between(OPAL_VEIN_MIN_SEGMENT_LENGTH, OPAL_VEIN_MAX_SEGMENT_LENGTH, { floor: false }) * lengthScale;
      const edge = distanceToOutline(shape, x, y, directionX, directionY);
      const reachedEdge = edge <= length;
      if (reachedEdge) {
        length = edge;
      }

      const endX = x + directionX * length;
      const endY = y + directionY * length;
      if (length >= OPAL_VEIN_MIN_VISIBLE_LENGTH && !crossesCrater(craters, x, y, endX, endY)) {
        next = { x: endX, y: endY, angle: candidateAngle, length, reachedEdge };
      }
    }

    if (!next) {
      return;
    }

    segments.push({
      x1: x,
      y1: y,
      x2: next.x,
      y2: next.y,
      distance,
      hueOffset: growth.hueOffset,
      phase: growth.phase,
      width
    });

    // A branch grows from the point where this piece ends, to one side or the other
    if (!next.reachedEdge && growth.depth < OPAL_VEIN_MAX_BRANCH_DEPTH && Math.random() < OPAL_VEIN_BRANCH_CHANCE) {
      const side = Math.random() < 0.5 ? -1 : 1;
      growVein(segments, shape, craters, {
        x: next.x,
        y: next.y,
        angle: next.angle + side * between(OPAL_VEIN_BRANCH_MIN_ANGLE, OPAL_VEIN_BRANCH_MAX_ANGLE, { floor: false }),
        distance: distance + next.length,
        depth: growth.depth + 1,
        hueOffset: growth.hueOffset,
        phase: growth.phase
      });
    }

    x = next.x;
    y = next.y;
    angle = next.angle;
    distance += next.length;

    if (next.reachedEdge) {
      return;
    }
  }
}

// =====================================================================================
// Tick
// =====================================================================================

export function tickOpalAsteroid(asteroid: Asteroid, deltaTime: number): void {
  const opalState = asteroid.data.opalState!;

  opalState.timer -= deltaTime;
  if (opalState.timer > 0) {
    return;
  }

  switch (opalState.phase) {
    case 'quiet':
      opalState.phase = 'glinting';
      opalState.timer = OPAL_GLINT_TIME;
      break;
    case 'glinting':
      opalState.phase = 'shining';
      opalState.timer = OPAL_SHINE_TIME;
      break;
    case 'shining':
      opalState.phase = 'quiet';
      opalState.timer = between(OPAL_QUIET_MIN_TIME, OPAL_QUIET_MAX_TIME, { floor: false });
      break;
  }
}

// =====================================================================================
// Draw
// =====================================================================================

/**
 * The asteroid: a nearly black, slightly blue rock, shaded like the others, with craters and veins of rainbow
 * color that shimmer. Just before it shines, the veins flare up as a warning.
 * Needs the asteroid's shape, craters, lightness, angle and data.opalState.
 */
export function drawOpalAsteroid(ctx: CanvasRenderingContext2D, asteroid: Asteroid): void {
  const { x, y, r, hitbox } = asteroid;
  const { angle, shape } = hitbox;
  const opalState = asteroid.data.opalState!;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);

  ctx.save();

  // The body, traced in game coordinates so the light stays where it is while the rock turns
  ctx.beginPath();
  shape.forEach(([px, py], i) => {
    const worldX = x + (px * cos - py * sin) * r;
    const worldY = y + (px * sin + py * cos) * r;
    if (i === 0) ctx.moveTo(worldX, worldY);
    else ctx.lineTo(worldX, worldY);
  });
  ctx.closePath();

  // The veins are kept inside the rock
  ctx.save();
  ctx.clip();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(r, r);

  ctx.globalCompositeOperation = 'source-over';
  drawVeins(ctx, opalState.veins ?? [], asteroid.animationClock);
  ctx.globalCompositeOperation = 'source-over';
  ctx.restore();

  ctx.restore();
}

/**
 * Draws the veins in two passes, a wide faint glow and a thin bright core. Each straight piece has a gradient through
 * the colors of the rainbow, set by how far along its vein it is, so the colors run on across the joins and slide
 * along the vein as time passes.
 */
function drawVeins(ctx: CanvasRenderingContext2D, veins: readonly OpalVeinSegment[], clock: number): void {
  ctx.lineCap = 'round';

  for (const vein of veins) {
    const length = Math.hypot(vein.x2 - vein.x1, vein.y2 - vein.y1);
    if (length < 1e-4) continue;

    const gradient = ctx.createLinearGradient(vein.x1, vein.y1, vein.x2, vein.y2);
    for (let stop = 0; stop < OPAL_VEIN_COLOR_STOP_COUNT; stop++) {
      const t = stop / (OPAL_VEIN_COLOR_STOP_COUNT - 1);
      const hue =
        (vein.hueOffset + (vein.distance + t * length) * OPAL_VEIN_HUE_PER_DISTANCE + clock * OPAL_VEIN_HUE_SPEED) %
        360;
      gradient.addColorStop(t, `hsl(${hue} 100% 68%)`);
    }

    ctx.beginPath();
    ctx.moveTo(vein.x1, vein.y1);
    ctx.lineTo(vein.x2, vein.y2);
    ctx.strokeStyle = gradient;

    ctx.lineWidth = OPAL_VEIN_WIDTH * vein.width;
    ctx.stroke();
  }

  ctx.globalAlpha = 1;
}

// =====================================================================================
// Drawing the shine
// =====================================================================================

/**
 * Draws the rainbow light the opal throws onto the screen while it shines: a few bright spots, in places that
 * depend on where the asteroid is. Draw it last in the frame, over the HUD. It draws nothing while the opal is quiet.
 */
export function drawOpalShine(ctx: CanvasRenderingContext2D, asteroid: Asteroid, opalAsteroidCount: number): void {
  const opalState = asteroid.data.opalState!;
  const intensity = getOpalShineIntensity(opalState);
  if (intensity <= 0) {
    return;
  }

  // A slight flicker, so the light seems to dance
  const flicker =
    1 -
    OPAL_SHINE_FLICKER_OPACITY +
    OPAL_SHINE_FLICKER_OPACITY * Math.sin(asteroid.animationClock * Math.PI * 2 * OPAL_SHINE_FLICKER_INTERVAL);
  const amount =
    opalAsteroidCount <= OPAL_SHINE_MAX_COUNT / 3 ? 3 : opalAsteroidCount <= OPAL_SHINE_MAX_COUNT / 2 ? 2 : 1;

  ctx.save();
  ctx.globalCompositeOperation = 'source-over';
  getOpalShineSpots(asteroid, amount).forEach((spot, index) => {
    drawShineSpot(ctx, spot.x, spot.y, spot.radius, intensity * flicker, asteroid.animationClock * 0.4 + index);
  });
  ctx.restore();
}

/** How bright the shine is right now, from 0 to 1: it swells quickly and fades out more slowly. */
function getOpalShineIntensity(opal: OpalState): number {
  if (opal.phase !== 'shining') {
    return 0;
  }

  const age = OPAL_SHINE_TIME - opal.timer;
  return Math.min(clamp(age / OPAL_SHINE_FADE_IN, 0, 1), clamp(opal.timer / OPAL_SHINE_FADE_OUT, 0, 1));
}

/** Where the spots of light land on the screen, from the asteroid's position. Biggest first. */
function getOpalShineSpots(asteroid: Asteroid, amount: number): { x: number; y: number; radius: number }[] {
  const centerX = GAME_WIDTH / 2;
  const centerY = GAME_HEIGHT / 2;
  const toCenterX = centerX - asteroid.x;
  const toCenterY = centerY - asteroid.y;
  const length = Math.hypot(toCenterX, toCenterY) || 1;
  const sideX = -toCenterY / length;
  const sideY = toCenterX / length;
  const seed = asteroid.data.opalState!.seed;

  return OPAL_SHINE_SPOTS.map((spot, index) => {
    if (index + 1 > amount) {
      return null;
    }

    const sideways = (hash(seed + index * 3.1) - 0.5) * 2 * OPAL_SHINE_SPREAD * Math.min(1, spot.distance);

    return {
      x: centerX + toCenterX * spot.distance + sideX * sideways,
      y: centerY + toCenterY * spot.distance + sideY * sideways,
      radius: asteroid.r * spot.size
    };
  }).filter(Boolean) as { x: number; y: number; radius: number }[];
}

/** One spot of rainbow light: a white-hot centre inside rings of every color, with two thin streaks of glare across it. */
function drawShineSpot(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  intensity: number,
  turn: number
): void {
  const strength = intensity * OPAL_SHINE_MAX_OPACITY;

  // Rings of color, from the white centre out through violet, blue, green, yellow and orange to red
  const rainbow = ctx.createRadialGradient(x, y, 0, x, y, radius);
  rainbow.addColorStop(0, `rgba(255, 255, 255, ${strength})`);
  rainbow.addColorStop(0.22, `rgba(255, 255, 255, ${strength * 0.88})`);
  rainbow.addColorStop(0.38, `hsla(280, 100%, 84%, ${strength * 0.65})`);
  rainbow.addColorStop(0.5, `hsla(215, 100%, 72%, ${strength * 0.55})`);
  rainbow.addColorStop(0.6, `hsla(170, 100%, 66%, ${strength * 0.48})`);
  rainbow.addColorStop(0.7, `hsla(100, 100%, 66%, ${strength * 0.42})`);
  rainbow.addColorStop(0.8, `hsla(55, 100%, 66%, ${strength * 0.36})`);
  rainbow.addColorStop(0.9, `hsla(20, 100%, 62%, ${strength * 0.24})`);
  rainbow.addColorStop(1, 'hsla(0, 100%, 60%, 0)');

  ctx.fillStyle = rainbow;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();

  // Streaks of glare that turn slowly
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(turn);
  for (const angle of [0, Math.PI / 2]) {
    ctx.save();
    ctx.rotate(angle);
    const streak = ctx.createLinearGradient(-radius * 1.6, 0, radius * 1.6, 0);
    streak.addColorStop(0, 'rgba(255, 255, 255, 0)');
    streak.addColorStop(0.5, `rgba(255, 255, 255, ${strength * 0.9})`);
    streak.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = streak;
    ctx.fillRect(-radius * 1.6, -2.5, radius * 3.2, 5);
    ctx.restore();
  }
  ctx.restore();
}
