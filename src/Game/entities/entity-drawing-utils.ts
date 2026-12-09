import { type Asteroid, getAsteroidPolygon } from '../asteroids';
import { withAlpha } from '../utils';

const SCAN_OUTLINE_WIDTH = 2;
const SCAN_OUTLINE_COLOR = '#7fe8ff';
const SCAN_LINE_SHADOW_COLOR = '#7fe8ff';
const SCAN_LINE_SHADOW_HEIGHT = 14;
const SCAN_LINE_HEIGHT = 2;
const SCAN_LINE_COLOR = 'rgba(220, 250, 255, 0.95)';
const SCAN_PROGRESS_RING_EMPTY_COLOR = 'rgba(127, 232, 255, 0.2)';
const SCAN_PROGRESS_RING_FILLED_COLOR = 'rgba(160, 245, 255, 0.95)';

export function drawAsteroidScan(ctx: CanvasRenderingContext2D, asteroid: Asteroid, time: number): void {
  const polygon = getAsteroidPolygon(asteroid);
  const fraction = asteroid.scan % 1;

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  // Outline
  ctx.beginPath();
  polygon.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.closePath();
  ctx.lineJoin = 'round';
  ctx.lineWidth = SCAN_OUTLINE_WIDTH;
  ctx.strokeStyle = withAlpha(SCAN_OUTLINE_COLOR, 0.5 + 0.3 * Math.sin(time * 14));
  ctx.stroke();

  // A horizontal line passing over the asteroid twice during the analysis, clipped to its outline
  ctx.save();
  ctx.clip();
  const top = asteroid.y - asteroid.r;
  const sweep = (asteroid.scan * 2) % 1;
  const lineY = top + sweep * asteroid.r * 2;
  const glow = ctx.createLinearGradient(0, lineY - SCAN_LINE_SHADOW_HEIGHT, 0, lineY + SCAN_LINE_HEIGHT);
  glow.addColorStop(0, withAlpha(SCAN_LINE_SHADOW_COLOR, 0));
  glow.addColorStop(1, withAlpha(SCAN_LINE_SHADOW_COLOR, 0.45));
  ctx.fillStyle = glow;
  ctx.fillRect(
    asteroid.x - asteroid.r,
    lineY - SCAN_LINE_SHADOW_HEIGHT,
    asteroid.r * 2,
    SCAN_LINE_HEIGHT + SCAN_LINE_SHADOW_HEIGHT
  );
  ctx.fillStyle = SCAN_LINE_COLOR;
  ctx.fillRect(asteroid.x - asteroid.r, lineY, asteroid.r * 2, SCAN_LINE_HEIGHT);
  ctx.restore();

  // Progress ring
  const ringRadius = asteroid.r * 1.15;
  ctx.beginPath();
  ctx.arc(asteroid.x, asteroid.y, ringRadius, 0, Math.PI * 2);
  ctx.lineWidth = 2;
  ctx.strokeStyle = SCAN_PROGRESS_RING_EMPTY_COLOR;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(asteroid.x, asteroid.y, ringRadius, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * fraction);
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  ctx.strokeStyle = SCAN_PROGRESS_RING_FILLED_COLOR;
  ctx.stroke();

  ctx.restore();
}
