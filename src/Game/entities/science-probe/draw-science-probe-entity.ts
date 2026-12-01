import { getAsteroidPolygon } from 'spaceship-survival-3/Game/asteroids';
import { AbilityAlmanac, AbilityClass } from 'spaceship-survival-3/Game/spaceships';
import { clamp01 } from 'spaceship-survival-3/Game/utils';
import type { ScienceProbe } from './science-probe-entity';

export function drawScienceProbe(ctx: CanvasRenderingContext2D, probe: ScienceProbe, time: number): void {
  const probeStats = AbilityAlmanac[AbilityClass.SCIENTIST].q;

  if (probe.phase === 'analyzing' && probe.target) {
    drawScienceProbeScan(ctx, probe, time);
  }

  const alpha = probe.phase === 'lost' ? 1 - clamp01(probe.lostTime / probeStats.lostFadeTime) : 1;
  const r = probeStats.radius;

  ctx.save();
  ctx.globalAlpha = alpha;

  // Trail while it travels
  if (probe.phase === 'flying' || probe.phase === 'transfer') {
    const tailX = probe.x - probe.direction[0] * 26;
    const tailY = probe.y - probe.direction[1] * 26;
    const trail = ctx.createLinearGradient(probe.x, probe.y, tailX, tailY);
    trail.addColorStop(0, 'rgba(127, 232, 255, 0.7)');
    trail.addColorStop(1, 'rgba(127, 232, 255, 0)');
    ctx.strokeStyle = trail;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(probe.x, probe.y);
    ctx.lineTo(tailX, tailY);
    ctx.stroke();
  }

  ctx.translate(probe.x, probe.y);

  // Sitting on an asteroid it faces away from it; otherwise it faces where it is going
  if (probe.phase === 'analyzing' && probe.target) {
    ctx.rotate(Math.atan2(probe.x - probe.target.x, -(probe.y - probe.target.y)));
  } else {
    ctx.rotate(Math.atan2(probe.direction[0], -probe.direction[1]));
  }

  // Antenna
  ctx.strokeStyle = 'rgba(207, 227, 255, 0.9)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.lineTo(0, -r - 6);
  ctx.stroke();
  ctx.fillStyle = `rgba(255, 120, 120, ${0.4 + 0.6 * (0.5 + 0.5 * Math.sin(time * 12))})`;
  ctx.beginPath();
  ctx.arc(0, -r - 6, 1.6, 0, Math.PI * 2);
  ctx.fill();

  // Body
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
  const body = ctx.createRadialGradient(-r * 0.3, -r * 0.3, 0.5, 0, 0, r);
  body.addColorStop(0, '#e8f1f2');
  body.addColorStop(1, '#5a6e96');
  ctx.fillStyle = body;
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.stroke();

  // Lens
  ctx.fillStyle = '#7fe8ff';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.35, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawScienceProbeScan(ctx: CanvasRenderingContext2D, probe: ScienceProbe, time: number): void {
  const target = probe.target!;
  const polygon = getAsteroidPolygon(target);
  const fraction = clamp01(probe.analysisProgress / probe.analysisTime);

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  // Outline
  ctx.beginPath();
  polygon.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.closePath();
  ctx.lineJoin = 'round';
  ctx.lineWidth = 2;
  ctx.strokeStyle = `rgba(127, 232, 255, ${0.5 + 0.3 * Math.sin(time * 14)})`;
  ctx.stroke();

  // A horizontal line passing over the asteroid twice during the analysis, clipped to its outline
  ctx.save();
  ctx.clip();
  const top = target.y - target.r;
  const sweep = (probe.analysisProgress / (probe.analysisTime / 2)) % 1;
  const lineY = top + sweep * target.r * 2;
  const glow = ctx.createLinearGradient(0, lineY - 14, 0, lineY + 2);
  glow.addColorStop(0, 'rgba(127, 232, 255, 0)');
  glow.addColorStop(1, 'rgba(127, 232, 255, 0.45)');
  ctx.fillStyle = glow;
  ctx.fillRect(target.x - target.r, lineY - 14, target.r * 2, 16);
  ctx.fillStyle = 'rgba(220, 250, 255, 0.95)';
  ctx.fillRect(target.x - target.r, lineY, target.r * 2, 2);
  ctx.restore();

  // Progress ring
  const ringRadius = target.r * 1.15;
  ctx.beginPath();
  ctx.arc(target.x, target.y, ringRadius, 0, Math.PI * 2);
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(127, 232, 255, 0.2)';
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(target.x, target.y, ringRadius, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * fraction);
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(160, 245, 255, 0.95)';
  ctx.stroke();

  ctx.restore();
}
