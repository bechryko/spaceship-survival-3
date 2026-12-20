import { HSLColor } from 'spaceship-survival-3/Game/models';
import { hash, hslString, hslToHex, withAlpha } from 'spaceship-survival-3/Game/utils';
import type { Asteroid } from '../asteroid';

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
export function drawChristmasBulb(ctx: CanvasRenderingContext2D, asteroid: Asteroid): void {
  const { x, y, r, hitbox, color } = asteroid;
  const { angle } = hitbox;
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
  glow.addColorStop(0, withAlpha(hslToHex(glowColor), 0));
  glow.addColorStop(0.62, withAlpha(hslToHex(glowColor), 0.24));
  glow.addColorStop(1, withAlpha(hslToHex(glowColor), 0));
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
  shine.addColorStop(0, withAlpha('#ffffff', 0.85));
  shine.addColorStop(1, withAlpha('#ffffff', 0));
  ctx.fillStyle = shine;
  ctx.beginPath();
  ctx.arc(0, 0, 1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = withAlpha('#ffffff', 0.95);
  ctx.beginPath();
  ctx.arc(-0.46, -0.52, 0.055, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(0, 0, 0.86, 0.35, 1.2);
  ctx.lineWidth = 0.05;
  ctx.lineCap = 'round';
  ctx.strokeStyle = withAlpha('#ffffff', 0.28);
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
    ctx.strokeStyle = withAlpha(hslToHex({ hue, saturation: 95, lightness: 88 }), 0.42);
    ctx.lineWidth = 0.075;
    for (const radius of [0, 0.42, 0.78]) {
      ctx.beginPath();
      ctx.ellipse(0, 0, radius, 0.97, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (pattern === BULB_PATTERN_DOTS) {
    ctx.fillStyle = withAlpha(hslToHex({ hue, saturation: 95, lightness: 90 }), 0.42);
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
    ctx.fillStyle = withAlpha(hslToHex({ hue, saturation: 95, lightness: 88 }), 0.34);
    ctx.fillRect(-1.1, -0.17, 2.2, 0.34);
    ctx.strokeStyle = withAlpha(hslToHex({ hue, saturation: 95, lightness: 92 }), 0.5);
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
