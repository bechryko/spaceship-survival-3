import { drawSvgIcon } from 'spaceship-survival-3/Game/utils';
import type { ChristmasGift } from './christmas-gift-entity';

const GIFT_LIGHT_X = -0.32; // where the light spot is on the ball
const GIFT_LIGHT_Y = -0.36;
const GIFT_OUTLINE_COLOR = 'hsl(214 36% 66%)';
const GIFT_OUTLINE_WIDTH = 0.06;

const GIFT_GLOW_COLOR = '255, 222, 150';
const GIFT_GLOW_RADIUS_MULTIPLIER = 1.7;

const RIBBON_COLOR = '#d62c3a';
const RIBBON_DARK_COLOR = '#8f1621';
const RIBBON_LIGHT_COLOR = '#ff7a82';
const RIBBON_HALF_WIDTH = 0.28;
const RIBBON_KNOT_SIZE = 0.15;
const RIBBON_TAIL_SIZE = 1.5;

const BOW_SCALE = 2;
const BOW_Y_OFFSET = -0.94;

const BADGE_RADIUS = 0.6;
const BADGE_COLOR = 'hsl(214 52% 50%)';
const BADGE_HIGHLIGHT_COLOR = 'hsl(212 60% 66%)';
const BADGE_BORDER_COLOR = 'rgba(255, 255, 255, 0.85)';

const ICON_SIZE = 0.6;
const ICON_COLOR = '#ffffff';

const GIFT_MAX_SWING = 0.12;
const GIFT_SWING_SPEED = 1.4;

export function drawChristmasGift(ctx: CanvasRenderingContext2D, gift: ChristmasGift): void {
  const { x, y, r, icon, phase } = gift;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(phase * GIFT_SWING_SPEED) * GIFT_MAX_SWING);
  ctx.scale(r, r);

  // A warm glow that slowly swells and fades
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, GIFT_GLOW_RADIUS_MULTIPLIER);
  const pulse = 0.5 + 0.5 * Math.sin(phase * 2.4);
  glow.addColorStop(0, `rgba(${GIFT_GLOW_COLOR}, 0)`);
  glow.addColorStop(1 / GIFT_GLOW_RADIUS_MULTIPLIER, `rgba(${GIFT_GLOW_COLOR}, ${0.16 + 0.12 * pulse})`);
  glow.addColorStop(1, `rgba(${GIFT_GLOW_COLOR}, 0)`);
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, GIFT_GLOW_RADIUS_MULTIPLIER, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // The ball
  const body = ctx.createRadialGradient(GIFT_LIGHT_X, GIFT_LIGHT_Y, 0, GIFT_LIGHT_X, GIFT_LIGHT_Y, 1.45);
  body.addColorStop(0, 'hsl(210 60% 99%)');
  body.addColorStop(0.5, 'hsl(212 52% 92%)');
  body.addColorStop(1, 'hsl(217 44% 76%)');
  ctx.beginPath();
  ctx.arc(0, 0, 1, 0, Math.PI * 2);
  ctx.fillStyle = body;
  ctx.fill();

  // The ribbon: a band down the middle of the ball, shaded darker toward its edges
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, 0.99, 0, Math.PI * 2);
  ctx.clip();
  const ribbon = ctx.createLinearGradient(-RIBBON_HALF_WIDTH, 0, RIBBON_HALF_WIDTH, 0);
  ribbon.addColorStop(0, RIBBON_DARK_COLOR);
  ribbon.addColorStop(0.35, RIBBON_COLOR);
  ribbon.addColorStop(0.55, RIBBON_LIGHT_COLOR);
  ribbon.addColorStop(1, RIBBON_DARK_COLOR);
  ctx.fillStyle = ribbon;
  ctx.fillRect(-RIBBON_HALF_WIDTH, -1.1, RIBBON_HALF_WIDTH * 2, 2.2);
  ctx.restore();

  // The badge with the icon, like a tag tied to the ribbon
  const badge = ctx.createLinearGradient(0, -BADGE_RADIUS, 0, BADGE_RADIUS);
  badge.addColorStop(0, BADGE_HIGHLIGHT_COLOR);
  badge.addColorStop(1, BADGE_COLOR);
  ctx.beginPath();
  ctx.arc(0, 0, BADGE_RADIUS, 0, Math.PI * 2);
  ctx.fillStyle = badge;
  ctx.fill();
  ctx.lineWidth = 0.035;
  ctx.strokeStyle = BADGE_BORDER_COLOR;
  ctx.stroke();

  // Drawn in this scaled space, so the icon's size is relative to the gift's radius
  drawSvgIcon(ctx, icon, 0, 0, BADGE_RADIUS * 2 * ICON_SIZE * 1.18, ICON_COLOR);

  // The outline of the ball
  ctx.beginPath();
  ctx.arc(0, 0, 1, 0, Math.PI * 2);
  ctx.lineWidth = GIFT_OUTLINE_WIDTH;
  ctx.strokeStyle = GIFT_OUTLINE_COLOR;
  ctx.stroke();

  // The bow, sitting on the top of the ball
  ctx.save();
  ctx.translate(0, BOW_Y_OFFSET);
  drawBow(ctx);
  ctx.restore();

  // Glints
  drawGlint(ctx, 0.72, -0.52, 0.1, (0.5 + 0.5 * Math.sin(phase * 3)) ** 2);
  drawGlint(ctx, -0.78, 0.3, 0.08, (0.5 + 0.5 * Math.sin(phase * 2.3 + 2)) ** 2);

  ctx.restore();
}

/** The bow on top of the gift, drawn with its knot at the origin. */
function drawBow(ctx: CanvasRenderingContext2D): void {
  ctx.lineJoin = 'round';

  // The two tails hanging down over the ball, each with a notch cut out of its end
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.rotate(side * 0.38);
    ctx.beginPath();
    ctx.moveTo(-0.055 * RIBBON_TAIL_SIZE, 0);
    ctx.lineTo(0.055 * RIBBON_TAIL_SIZE, 0);
    ctx.lineTo(0.08 * RIBBON_TAIL_SIZE, 0.34 * RIBBON_TAIL_SIZE);
    ctx.lineTo(0, 0.27 * RIBBON_TAIL_SIZE);
    ctx.lineTo(-0.08 * RIBBON_TAIL_SIZE, 0.34 * RIBBON_TAIL_SIZE);
    ctx.closePath();
    ctx.fillStyle = RIBBON_COLOR;
    ctx.fill();
    ctx.lineWidth = 0.02;
    ctx.strokeStyle = RIBBON_DARK_COLOR;
    ctx.stroke();
    ctx.restore();
  }

  // The loops, each with a darker inside
  for (const side of [-1, 1] as const) {
    bowLoopPath(ctx, side, BOW_SCALE);
    ctx.fillStyle = RIBBON_COLOR;
    ctx.fill();
    ctx.lineWidth = 0.02;
    ctx.strokeStyle = RIBBON_DARK_COLOR;
    ctx.stroke();

    bowLoopPath(ctx, side, BOW_SCALE * 0.6);
    ctx.fillStyle = RIBBON_DARK_COLOR;
    ctx.fill();

    // A highlight along the top of the loop
    ctx.beginPath();
    ctx.moveTo(side * 0.14, -0.15);
    ctx.quadraticCurveTo(side * 0.3, -0.27, side * 0.43, -0.17);
    ctx.lineWidth = 0.022;
    ctx.lineCap = 'round';
    ctx.strokeStyle = RIBBON_LIGHT_COLOR;
    ctx.stroke();
  }

  // The knot in the middle
  ctx.beginPath();
  ctx.arc(0, 0, RIBBON_KNOT_SIZE, 0, Math.PI * 2);
  ctx.fillStyle = RIBBON_COLOR;
  ctx.fill();
  ctx.lineWidth = 0.02;
  ctx.strokeStyle = RIBBON_DARK_COLOR;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-RIBBON_KNOT_SIZE * 0.3, -RIBBON_KNOT_SIZE * 0.35, RIBBON_KNOT_SIZE * 0.3, 0, Math.PI * 2);
  ctx.fillStyle = RIBBON_LIGHT_COLOR;
  ctx.fill();
}

function bowLoopPath(ctx: CanvasRenderingContext2D, side: -1 | 1, scale: number): void {
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(
    side * 0.16 * scale,
    -0.34 * scale,
    side * 0.54 * scale,
    -0.36 * scale,
    side * 0.45 * scale,
    -0.08 * scale
  );
  ctx.bezierCurveTo(side * 0.4 * scale, 0.09 * scale, side * 0.16 * scale, 0.07 * scale, 0, 0);
  ctx.closePath();
}

/** A small four-pointed glint that twinkles, to catch the eye. */
function drawGlint(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, twinkle: number): void {
  const length = size * (0.4 + 0.6 * twinkle);

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round';
  ctx.lineWidth = 0.022;
  ctx.strokeStyle = `rgba(255, 255, 255, ${0.3 + 0.65 * twinkle})`;
  ctx.beginPath();
  ctx.moveTo(x - length, y);
  ctx.lineTo(x + length, y);
  ctx.moveTo(x, y - length);
  ctx.lineTo(x, y + length);
  ctx.stroke();
  ctx.restore();
}
