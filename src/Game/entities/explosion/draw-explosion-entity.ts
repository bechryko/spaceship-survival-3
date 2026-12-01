import { darken, lighten, withAlpha } from 'spaceship-survival-3/Game/utils';
import { entityGlobalConstants } from '../entity-global-constants';
import type { Explosion } from './explosion-entity';

const EXPLOSION_DEFAULT_COLOR = '#ff9632';
const EXPLOSION_DEFAULT_EDGE_COLOR = '#ff5014';
const EXPLOSION_EDGE_COLOR_DARKEN = 0.5;
const EXPLOSION_DEFAULT_RING_COLOR = '#ffc878';
const EXPLOSION_RING_COLOR_LIGHTEN = 0.6;
const EXPLOSION_DEFAULT_SPARK_COLOR = '#ffd28c';
const EXPLOSION_SPARK_COLOR_LIGHTEN = 0.75;

export function drawExplosion(ctx: CanvasRenderingContext2D, explosion: Explosion) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  const t = explosion.age / entityGlobalConstants.explosion.duration;
  const ease = 1 - (1 - t) ** 3;
  const fade = 1 - t;

  const color = explosion.color ?? EXPLOSION_DEFAULT_COLOR;
  const edgeColor = explosion.color
    ? darken(explosion.color, EXPLOSION_EDGE_COLOR_DARKEN)
    : EXPLOSION_DEFAULT_EDGE_COLOR;
  const ringColor = explosion.color
    ? lighten(explosion.color, EXPLOSION_RING_COLOR_LIGHTEN)
    : EXPLOSION_DEFAULT_RING_COLOR;
  const sparkColor = explosion.color
    ? lighten(explosion.color, EXPLOSION_SPARK_COLOR_LIGHTEN)
    : EXPLOSION_DEFAULT_SPARK_COLOR;

  // Fireball flash
  const flashRadius = explosion.r * (0.6 + 0.9 * ease);
  const flash = ctx.createRadialGradient(explosion.x, explosion.y, 0, explosion.x, explosion.y, flashRadius);
  flash.addColorStop(0, withAlpha('#ffffff', fade));
  flash.addColorStop(0.4, withAlpha(color, fade * 0.7));
  flash.addColorStop(1, withAlpha(edgeColor, 0));
  ctx.fillStyle = flash;
  ctx.beginPath();
  ctx.arc(explosion.x, explosion.y, flashRadius, 0, Math.PI * 2);
  ctx.fill();

  // Shockwave ring
  ctx.beginPath();
  ctx.arc(explosion.x, explosion.y, explosion.r * (0.5 + 1.6 * ease), 0, Math.PI * 2);
  ctx.lineWidth = 0.5 + 3 * fade;
  ctx.strokeStyle = withAlpha(ringColor, fade * 0.8);
  ctx.stroke();

  // Sparks flying outwards
  ctx.fillStyle = withAlpha(sparkColor, fade);
  for (const spark of explosion.sparks) {
    const d = spark.distance * ease;
    ctx.beginPath();
    ctx.arc(
      explosion.x + Math.cos(spark.angle) * d,
      explosion.y + Math.sin(spark.angle) * d,
      spark.size * fade,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  ctx.restore();
}
