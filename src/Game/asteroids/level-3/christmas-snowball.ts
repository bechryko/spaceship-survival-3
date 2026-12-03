import type { Asteroid } from '../asteroid';
import { asteroidGlobalConstants } from '../asteroid-global-constants';
import { drawAsteroidChristmasLights } from '../decoration';

const SNOWBALL_LIGHT_X = -0.32; // where the light spot is, relative to the ball's centre and radius
const SNOWBALL_LIGHT_Y = -0.36;
const SNOWBALL_OUTLINE_COLOR = 'hsl(214, 36%, 68%)';
const SNOWBALL_HALO_COLOR = '190, 220, 255';

const SNOWBALL_GRAIN_COLOR = 'rgba(120, 150, 195, 0.22)';
const SNOWBALL_SPARKLE_SPEED = 2.2;

export function drawSnowball(ctx: CanvasRenderingContext2D, asteroid: Asteroid): void {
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
  ctx.lineWidth = asteroidGlobalConstants.outlineWidth;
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
