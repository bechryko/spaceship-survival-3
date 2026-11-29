import { Asteroid, getOutlinePoint } from '../../asteroids';
import { Point } from '../../models';
import { between, chance, randomAngle } from '../../utils';

// =====================================================================================
// Models
// =====================================================================================

export interface ChristmasLights {
  start: Point;
  end: Point;
  sag: number;
  bulbs: ChristmasBulb[];
  phase: number;
}

export interface ChristmasBulb {
  t: number;
  color: string;
  blinkOffset: number;
}

// =====================================================================================
// Constants
// =====================================================================================

export const ASTEROID_CHRISTMAS_LIGHTS_CHANCE = 0.6;
export const ASTEROID_CHRISTMAS_LIGHTS_ADDITIONAL_CHANCE = 0.2;
export const ASTEROID_CHRISTMAS_LIGHTS_MAX_AMOUNT = 4;

const CHRISTMAS_LIGHT_COLORS = ['#ff4d4d', '#ffd166', '#5ee27a', '#5aa9ff', '#ff8ad8'];

const LIGHTS_END_INSET = 1; // the wire ends just inside the outline, so its pins sit on the asteroid
const LIGHTS_MIN_SAG = 0;
const LIGHTS_MAX_SAG = 0.3;
const LIGHTS_BULBS_PER_UNIT_LENGTH = 4.2;
const LIGHTS_MIN_BULBS = 5;
const LIGHTS_FIRST_BULB_T = 0.1; // keeps the bulbs off the very ends of the wire
const LIGHTS_LAST_BULB_T = 0.9;

const WIRE_COLOR = '#1b3a2b';
const WIRE_HIGHLIGHT_COLOR = 'rgba(160, 220, 180, 0.35)';
const WIRE_WIDTH = 0.022;
const PIN_RADIUS = 0.028;

const SOCKET_COLOR = '#14221a';
const SOCKET_LENGTH = 0.04;
const SOCKET_WIDTH = 0.032;
const BULB_RADIUS = 0.055;
const BULB_UNLIT_COLOR = 'rgba(15, 18, 30, 0.85)';
const BULB_HALO_RADIUS_MULTIPLIER = 4.2;
const BULB_BLINK_OFFSET_STEP = 0.9;
const BULB_BLINK_SPEED = 2.6;

// =====================================================================================
// Create
// =====================================================================================

export function createChristmasLights(shape: readonly Point[]): ChristmasLights {
  const startAngle = randomAngle();
  const endAngle = startAngle + Math.PI + between(-0.7, 0.7, { floor: false });
  const outerStart = getOutlinePoint(shape, startAngle);
  const outerEnd = getOutlinePoint(shape, endAngle);
  const start: Point = [outerStart[0] * LIGHTS_END_INSET, outerStart[1] * LIGHTS_END_INSET];
  const end: Point = [outerEnd[0] * LIGHTS_END_INSET, outerEnd[1] * LIGHTS_END_INSET];

  const length = Math.hypot(end[0] - start[0], end[1] - start[1]);
  const count = Math.max(LIGHTS_MIN_BULBS, Math.round(length * LIGHTS_BULBS_PER_UNIT_LENGTH));

  const bulbs: ChristmasBulb[] = [];
  let previousColor = '';
  for (let i = 0; i < count; i++) {
    const colors = CHRISTMAS_LIGHT_COLORS.filter(color => color !== previousColor);
    const color = colors[Math.floor(Math.random() * colors.length)];
    previousColor = color;

    bulbs.push({
      t: LIGHTS_FIRST_BULB_T + ((LIGHTS_LAST_BULB_T - LIGHTS_FIRST_BULB_T) * i) / (count - 1),
      color,
      blinkOffset: i * BULB_BLINK_OFFSET_STEP
    });
  }

  return {
    start,
    end,
    sag: between(LIGHTS_MIN_SAG, LIGHTS_MAX_SAG, { floor: false }) * (chance() ? -1 : 1),
    bulbs,
    phase: between(0, 100, { floor: false })
  };
}

// =====================================================================================
// Draw
// =====================================================================================

export function drawAsteroidChristmasLights(ctx: CanvasRenderingContext2D, asteroid: Asteroid): void {
  for (const lights of asteroid.data.christmasLights!) {
    const [startX, startY] = lights.start;
    const [endX, endY] = lights.end;
    const chordX = endX - startX;
    const chordY = endY - startY;
    const length = Math.hypot(chordX, chordY);
    if (length < 1e-6) {
      return;
    }

    // The wire is a curve bent toward one side of the straight line between its ends
    const bow = lights.sag * length;
    const normalX = -chordY / length;
    const normalY = chordX / length;
    const controlX = (startX + endX) / 2 + normalX * bow;
    const controlY = (startY + endY) / 2 + normalY * bow;

    // The bulbs hang on the outside of the bend, the way a string of lights sags
    const outwardX = normalX * Math.sign(lights.sag || 1);
    const outwardY = normalY * Math.sign(lights.sag || 1);

    ctx.save();
    ctx.translate(asteroid.x, asteroid.y);
    ctx.rotate(asteroid.angle);
    ctx.scale(asteroid.r, asteroid.r);
    ctx.lineCap = 'round';

    // The wire
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.quadraticCurveTo(controlX, controlY, endX, endY);
    ctx.lineWidth = WIRE_WIDTH;
    ctx.strokeStyle = WIRE_COLOR;
    ctx.stroke();
    ctx.lineWidth = WIRE_WIDTH * 0.35;
    ctx.strokeStyle = WIRE_HIGHLIGHT_COLOR;
    ctx.stroke();

    // The pins at both ends
    ctx.fillStyle = WIRE_COLOR;
    for (const [x, y] of [lights.start, lights.end]) {
      ctx.beginPath();
      ctx.arc(x, y, PIN_RADIUS, 0, Math.PI * 2);
      ctx.fill();
    }

    // The bulbs
    for (const bulb of lights.bulbs) {
      const t = bulb.t;
      const x = (1 - t) * (1 - t) * startX + 2 * (1 - t) * t * controlX + t * t * endX;
      const y = (1 - t) * (1 - t) * startY + 2 * (1 - t) * t * controlY + t * t * endY;

      // The direction of the wire here, turned a quarter turn, and flipped if needed to point to the outside of the bend
      const tangentX = 2 * (1 - t) * (controlX - startX) + 2 * t * (endX - controlX);
      const tangentY = 2 * (1 - t) * (controlY - startY) + 2 * t * (endY - controlY);
      const tangentLength = Math.hypot(tangentX, tangentY) || 1;
      let hangX = -tangentY / tangentLength;
      let hangY = tangentX / tangentLength;
      if (hangX * outwardX + hangY * outwardY < 0) {
        hangX = -hangX;
        hangY = -hangY;
      }

      const lit = (0.5 + 0.5 * Math.sin(lights.phase * BULB_BLINK_SPEED + bulb.blinkOffset)) ** 1.4;
      drawBulb(ctx, x, y, hangX, hangY, bulb.color, lit);
    }

    ctx.restore();
  }
}

function drawBulb(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  directionX: number,
  directionY: number,
  color: string,
  lit: number
): void {
  const angle = Math.atan2(directionY, directionX);

  // The socket the bulb screws into, hanging off the wire
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = SOCKET_COLOR;
  ctx.fillRect(0, -SOCKET_WIDTH / 2, SOCKET_LENGTH, SOCKET_WIDTH);
  ctx.restore();

  // The bulb: a slightly stretched oval, pointing away from the wire
  const centerX = x + directionX * (SOCKET_LENGTH + BULB_RADIUS * 0.85);
  const centerY = y + directionY * (SOCKET_LENGTH + BULB_RADIUS * 0.85);

  // Its glow, which is what makes it look switched on. Added to the light already there.
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const haloRadius = BULB_RADIUS * BULB_HALO_RADIUS_MULTIPLIER;
  const halo = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, haloRadius);
  halo.addColorStop(0, color);
  halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.globalAlpha = 0.5 * lit;
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(centerX, centerY, haloRadius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Dark glass underneath, then the color on top, more or less opaque as it blinks
  ctx.fillStyle = BULB_UNLIT_COLOR;
  ctx.beginPath();
  ctx.ellipse(centerX, centerY, BULB_RADIUS * 1.15, BULB_RADIUS * 0.85, angle, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.globalAlpha = 0.35 + 0.65 * lit;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(centerX, centerY, BULB_RADIUS * 1.15, BULB_RADIUS * 0.85, angle, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // A small shine on it
  ctx.fillStyle = `rgba(255, 255, 255, ${0.15 + 0.5 * lit})`;
  ctx.beginPath();
  ctx.ellipse(
    centerX - directionY * BULB_RADIUS * 0.3 - directionX * BULB_RADIUS * 0.15,
    centerY + directionX * BULB_RADIUS * 0.3 - directionY * BULB_RADIUS * 0.15,
    BULB_RADIUS * 0.28,
    BULB_RADIUS * 0.18,
    angle,
    0,
    Math.PI * 2
  );
  ctx.fill();
}
