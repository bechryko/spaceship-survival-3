import { GameState } from '../core';
import type { HSLColor } from '../models';
import { between, drawGlow, hash, hslString, hslToHex } from '../utils';
import { Asteroid, AsteroidType } from './asteroid';
import { asteroidGlobalConstants } from './asteroid-global-constants';
import { drawActiveAsteroidActivity } from './level-2';

export function drawAsteroids(ctx: CanvasRenderingContext2D, state: GameState): void {
  for (const asteroid of state.asteroids) {
    if (!asteroid.active) {
      continue;
    }

    drawAsteroid(ctx, asteroid, state.statistics.time);
  }

  drawAsteroidEffects(ctx, state.asteroids, state.statistics.time);
}

const ASTEROID_OUTLINE_WIDTH = 5;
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

// =====================================================================================
// Christmas event
// =====================================================================================

const SNOWBALL_LIGHT_X = -0.32; // where the light spot is, relative to the ball's centre and radius
const SNOWBALL_LIGHT_Y = -0.36;
const SNOWBALL_OUTLINE_COLOR = 'hsl(214, 36%, 68%)';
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

  if (asteroid.data.christmasLights) {
    drawAsteroidChristmasLights(ctx, asteroid);
  }
}

const BULB_SATURATION = 82;
const BULB_LIGHT_X = -0.32; // where the light comes from: the upper left
const BULB_LIGHT_Y = -0.36;
const BULB_OUTLINE_WIDTH = 0.05;

const BULB_PATTERN_COUNT = 4;
const BULB_PATTERN_PLAIN = 0;
const BULB_PATTERN_STRIPES = 1;
const BULB_PATTERN_DOTS = 2;

const CAP_COLOR_LIGHT = 'hsl(48 90% 72%)';
const CAP_COLOR = 'hsl(44 85% 56%)';
const CAP_COLOR_DARK = 'hsl(38 72% 34%)';

/**
 * Draws the bulb: a glow in its color, a ball of glass shaded darker toward the edge away from the light, a
 * pattern, a dark outline, the shine on the glass (which stays where the light is as the bulb turns), and the cap.
 */
function drawChristmasBulb(ctx: CanvasRenderingContext2D, asteroid: Asteroid): void {
  const { x, y, r, angle, color } = asteroid;
  const { hue, lightness } = color;
  const pattern = Math.floor(hash(hue + 1) * BULB_PATTERN_COUNT);

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(r, r);

  // The bulb glows a little in its own color
  const glowColor: HSLColor<number> = {
    hue,
    saturation: 90,
    lightness: 60
  };

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 1.55);
  glow.addColorStop(0, hslString(glowColor, 0));
  glow.addColorStop(0.62, hslString(glowColor, 0.24));
  glow.addColorStop(1, hslString(glowColor, 0));
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, 1.55, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // The glass. The light stays put while the bulb turns, so the shading doesn't spin with it.
  const body = ctx.createRadialGradient(BULB_LIGHT_X, BULB_LIGHT_Y, 0, BULB_LIGHT_X, BULB_LIGHT_Y, 1.5);
  body.addColorStop(0, hslString({ hue, saturation: BULB_SATURATION - 14, lightness: lightness + 28 }));
  body.addColorStop(0.45, hslString({ hue, saturation: BULB_SATURATION, lightness: lightness + 4 }));
  body.addColorStop(1, hslString({ hue, saturation: BULB_SATURATION - 6, lightness: lightness - 24 }));
  ctx.beginPath();
  ctx.arc(0, 0, 1, 0, Math.PI * 2);
  ctx.fillStyle = body;
  ctx.fill();

  // The pattern, turning with the bulb and kept inside the ball
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, 0.99, 0, Math.PI * 2);
  ctx.clip();
  ctx.rotate(angle);
  drawPattern(ctx, pattern, hue);
  ctx.restore();

  // The outline
  ctx.beginPath();
  ctx.arc(0, 0, 1, 0, Math.PI * 2);
  ctx.lineWidth = BULB_OUTLINE_WIDTH;
  ctx.strokeStyle = hslString({ hue, saturation: 70, lightness: lightness - 28 });
  ctx.stroke();

  // The shine: a soft white patch where the light hits, a bright dot in it, and a faint reflection on the far side
  ctx.save();
  ctx.translate(-0.38, -0.42);
  ctx.rotate(-0.6);
  ctx.scale(0.3, 0.17);
  const shine = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  shine.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
  shine.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = shine;
  ctx.beginPath();
  ctx.arc(0, 0, 1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
  ctx.beginPath();
  ctx.arc(-0.46, -0.52, 0.055, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(0, 0, 0.86, 0.35, 1.2);
  ctx.lineWidth = 0.05;
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
  ctx.stroke();

  // The cap turns with the bulb, so as it tumbles the cap swings around it
  ctx.rotate(angle);
  drawCap(ctx);

  ctx.restore();
}

/** The pattern on the glass, drawn in the bulb's own frame (so it turns with it) over its shading. */
function drawPattern(ctx: CanvasRenderingContext2D, pattern: number, hue: number): void {
  ctx.lineCap = 'round';

  if (pattern === BULB_PATTERN_STRIPES) {
    // Lines running from the top of the ball to the bottom, like the seams of a globe
    ctx.strokeStyle = hslString({ hue, saturation: 95, lightness: 88 }, 0.42);
    ctx.lineWidth = 0.075;
    for (const radius of [0, 0.42, 0.78]) {
      ctx.beginPath();
      ctx.ellipse(0, 0, radius, 0.97, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (pattern === BULB_PATTERN_DOTS) {
    ctx.fillStyle = hslString({ hue, saturation: 95, lightness: 90 }, 0.42);
    const dots: [number, number, number][] = [[0, 0, 0.1]];
    for (let i = 0; i < 6; i++) {
      const angle = (i * Math.PI) / 3;
      dots.push([Math.cos(angle) * 0.46, Math.sin(angle) * 0.46, 0.075]);
      dots.push([Math.cos(angle + Math.PI / 6) * 0.8, Math.sin(angle + Math.PI / 6) * 0.8, 0.06]);
    }

    for (const [x, y, r] of dots) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (pattern !== BULB_PATTERN_PLAIN) {
    // A glittering band around the middle
    ctx.fillStyle = hslString({ hue, saturation: 95, lightness: 88 }, 0.34);
    ctx.fillRect(-1.1, -0.17, 2.2, 0.34);
    ctx.strokeStyle = hslString({ hue, saturation: 95, lightness: 92 }, 0.5);
    ctx.lineWidth = 0.02;
    ctx.beginPath();
    ctx.moveTo(-1.1, -0.17);
    ctx.lineTo(1.1, -0.17);
    ctx.moveTo(-1.1, 0.17);
    ctx.lineTo(1.1, 0.17);
    ctx.stroke();
  }
}

/** The gold cap on top of the bulb and the little hook ring above it, drawn in the bulb's own frame. */
function drawCap(ctx: CanvasRenderingContext2D): void {
  const gradient = ctx.createLinearGradient(-0.17, 0, 0.17, 0);
  gradient.addColorStop(0, CAP_COLOR_DARK);
  gradient.addColorStop(0.4, CAP_COLOR_LIGHT);
  gradient.addColorStop(1, CAP_COLOR_DARK);

  ctx.beginPath();
  ctx.roundRect(-0.17, -1.22, 0.34, 0.3, 0.04);
  ctx.fillStyle = gradient;
  ctx.fill();
  ctx.lineWidth = 0.025;
  ctx.strokeStyle = CAP_COLOR_DARK;
  ctx.stroke();

  // Ridges
  ctx.beginPath();
  ctx.moveTo(-0.17, -1.12);
  ctx.lineTo(0.17, -1.12);
  ctx.moveTo(-0.17, -1.04);
  ctx.lineTo(0.17, -1.04);
  ctx.lineWidth = 0.018;
  ctx.strokeStyle = CAP_COLOR_DARK;
  ctx.stroke();

  // The hook
  ctx.beginPath();
  ctx.arc(0, -1.36, 0.13, 0, Math.PI * 2);
  ctx.lineWidth = 0.035;
  ctx.strokeStyle = CAP_COLOR;
  ctx.stroke();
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

function drawAsteroidChristmasLights(ctx: CanvasRenderingContext2D, asteroid: Asteroid): void {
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
      drawChristmasLightBulb(ctx, x, y, hangX, hangY, bulb.color, lit);
    }

    ctx.restore();
  }
}

function drawChristmasLightBulb(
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
