import { AbilityClass, abilityGlobalConstants } from 'spaceship-survival-3/Game/spaceships';
import type { Laser } from './laser-entity';
import { withAlpha } from 'spaceship-survival-3/Game/utils';

const LASER_GLOW_COLOR = withAlpha('#ff3c6e', 0.55);
const LASER_GLOW_FADE_COLOR = withAlpha('#ff3c6e', 0);
const LASER_CORE_COLOR = withAlpha('#ffe6eb', 0.95);
const LASER_EMITTER_GLOW_COLOR = withAlpha('#ffdce6', 0.9);
const LASER_EMITTER_GLOW_RADIUS_MULTIPLIER = 20;
const LASER_FLARE_GLOW_COLOR = withAlpha('#fff0f5', 0.95);
const LASER_FLARE_WIDTH_MULTIPLIER = 1.5;

export function drawLaser(ctx: CanvasRenderingContext2D, laser: Laser): void {
  const { timeLeft, totalTime } = laser;
  if (timeLeft <= 0) {
    return;
  }

  const laserStats = abilityGlobalConstants[AbilityClass.DESTROYER].e;

  // Quick fade-in at the start, short fade-out at the end
  const intensity = Math.max(0, Math.min(1, (totalTime - timeLeft) / 0.12, timeLeft / 0.25));
  const x = laser.owner.x + laserStats.sideXOffset;
  const bottomY = laser.owner.y + laserStats.launchYOffset;
  const topY = Math.min(laser.topY, bottomY);
  const pulse = 1 + 0.12 * Math.sin(timeLeft * 70);

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  // Soft glow
  const glowRadius = (laser.width * 3 * pulse * intensity) / 2;
  if (glowRadius > 0.25) {
    const capY = Math.max(topY, bottomY - glowRadius);

    // Straight section: fades sideways
    const glow = ctx.createLinearGradient(x - glowRadius, 0, x + glowRadius, 0);
    glow.addColorStop(0, LASER_GLOW_FADE_COLOR);
    glow.addColorStop(0.5, LASER_GLOW_COLOR);
    glow.addColorStop(1, LASER_GLOW_FADE_COLOR);
    ctx.fillStyle = glow;
    ctx.fillRect(x - glowRadius, topY, glowRadius * 2, capY - topY);

    // Cap: the same fade, but radially, so it matches the straight section exactly at the join
    const cap = ctx.createRadialGradient(x, capY, 0, x, capY, glowRadius);
    cap.addColorStop(0, LASER_GLOW_COLOR);
    cap.addColorStop(1, LASER_GLOW_FADE_COLOR);
    ctx.fillStyle = cap;
    ctx.fillRect(x - glowRadius, capY, glowRadius * 2, glowRadius);
  }

  // Bright core
  const coreRadius = (laser.width * 0.5 * intensity) / 2;
  if (coreRadius > 0.1) {
    const coreCapY = Math.max(topY, bottomY - coreRadius);
    ctx.fillStyle = LASER_CORE_COLOR;
    ctx.beginPath();
    ctx.moveTo(x - coreRadius, topY);
    ctx.lineTo(x + coreRadius, topY);
    ctx.lineTo(x + coreRadius, coreCapY);
    ctx.arc(x, coreCapY, coreRadius, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
  }

  // Where the beam hits an iron asteroid: a flattened glow, as if the light spreads along its surface
  if (topY > 0) {
    const flareRadius = 24 * intensity * pulse;
    if (flareRadius > 0.5) {
      ctx.save();
      ctx.translate(x, topY);
      ctx.scale(LASER_FLARE_WIDTH_MULTIPLIER, 0.6);
      const flare = ctx.createRadialGradient(0, 0, 0, 0, 0, flareRadius);
      flare.addColorStop(0, LASER_FLARE_GLOW_COLOR);
      flare.addColorStop(1, LASER_GLOW_FADE_COLOR);
      ctx.fillStyle = flare;
      ctx.beginPath();
      ctx.arc(0, 0, flareRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // Glow at the emitter
  const emitterRadius = LASER_EMITTER_GLOW_RADIUS_MULTIPLIER * intensity;
  const emitter = ctx.createRadialGradient(x, bottomY, 0, x, bottomY, emitterRadius);
  emitter.addColorStop(0, LASER_EMITTER_GLOW_COLOR);
  emitter.addColorStop(1, LASER_GLOW_FADE_COLOR);
  ctx.fillStyle = emitter;
  ctx.beginPath();
  ctx.arc(x, bottomY, emitterRadius, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}
