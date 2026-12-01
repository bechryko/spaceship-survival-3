import { Asteroid, AsteroidType } from './asteroid';
import { asteroidGlobalConstants } from './asteroid-global-constants';

export const ASTEROID_OUTLINE_WIDTH = 5;

const CRATER_RIM_WIDTH = 3;

export function drawAsteroid(ctx: CanvasRenderingContext2D, asteroid: Asteroid) {
  if (asteroid.type === AsteroidType.CHRISTMAS_SNOWBALL) {
    drawSnowball(ctx, asteroid);
    return;
  }

  const { x, y, r, angle, color, shape, craters } = asteroid;
  const { hue, saturation, lightness } = color;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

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
  ctx.lineWidth = ASTEROID_OUTLINE_WIDTH;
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

  if (asteroid.data.christmasLights) {
    drawAsteroidChristmasLights(ctx, asteroid);
  }
}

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
const BULB_BLINK_SPEED = 2.6;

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

const SNOWBALL_LIGHT_X = -0.32; // where the light spot is, relative to the ball's centre and radius
const SNOWBALL_LIGHT_Y = -0.36;
const SNOWBALL_OUTLINE_COLOR = 'hsl(214 36% 66%)';
const SNOWBALL_HALO_COLOR = '190, 220, 255';

const SNOWBALL_GRAIN_COLOR = 'rgba(120, 150, 195, 0.22)';
const SNOWBALL_SPARKLE_SPEED = 2.2;

function drawSnowball(ctx: CanvasRenderingContext2D, asteroid: Asteroid): void {
  const { x, y, r, angle } = asteroid;
  const look = asteroid.data.snowballLook!;

  ctx.save();

  // A faint glow just outside the edge: snow is bright
  ctx.globalCompositeOperation = 'lighter';
  const haloRadius = r * asteroidGlobalConstants.christmasSnowball.haloRadiusMultiplier;
  const halo = ctx.createRadialGradient(x, y, 0, x, y, haloRadius);
  halo.addColorStop(0, `rgba(${SNOWBALL_HALO_COLOR}, 0)`);
  halo.addColorStop(
    1 / asteroidGlobalConstants.christmasSnowball.haloRadiusMultiplier,
    `rgba(${SNOWBALL_HALO_COLOR}, 0.22)`
  );
  halo.addColorStop(1, `rgba(${SNOWBALL_HALO_COLOR}, 0)`);
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(x, y, haloRadius, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';

  // The ball. The light stays put while the ball turns, so the shading doesn't spin with it.
  const body = ctx.createRadialGradient(
    x + r * SNOWBALL_LIGHT_X,
    y + r * SNOWBALL_LIGHT_Y,
    0,
    x + r * SNOWBALL_LIGHT_X,
    y + r * SNOWBALL_LIGHT_Y,
    r * 1.45
  );
  body.addColorStop(0, 'hsl(210 60% 99%)');
  body.addColorStop(0.5, 'hsl(212 52% 92%)');
  body.addColorStop(1, 'hsl(217 44% 76%)');
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = body;
  ctx.fill();

  // Everything on the surface is drawn in the ball's own frame, so it turns with it
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(r, r);

  ctx.fillStyle = SNOWBALL_GRAIN_COLOR;
  for (const [gx, gy] of look.grains) {
    ctx.beginPath();
    ctx.arc(gx, gy, 0.012, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();

  // The outline
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.lineWidth = ASTEROID_OUTLINE_WIDTH;
  ctx.strokeStyle = SNOWBALL_OUTLINE_COLOR;
  ctx.stroke();

  // The sparkles, on top of everything
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(r, r);
  for (const sparkle of look.sparkles) {
    const twinkle = (0.5 + 0.5 * Math.sin(look.phase * SNOWBALL_SPARKLE_SPEED + sparkle.offset)) ** 2;
    const { x, y, size } = sparkle;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    const glow = ctx.createRadialGradient(x, y, 0, x, y, size * 1.6);
    glow.addColorStop(0, `rgba(255, 255, 255, ${0.55 * twinkle})`);
    glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, size * 1.6, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  ctx.restore();
}
