import { hash } from 'spaceship-survival-3/Game/utils';
import type { BeamSpark, ParticleBeam } from './particle-beam-entity';

const PARTICLE_BEAM_COLOR = '185, 150, 255'; // r, g, b, so that opacities can be added
const PARTICLE_BEAM_TRAIL_LENGTH = 170; // the streak of light behind the head
const PARTICLE_BEAM_TRAIL_PARTICLES = 7;
const PARTICLE_BEAM_STOP_FADE_TIME = 0.15; // seconds for the trail to catch up with the head, once it has stopped
const PARTICLE_BEAM_MUZZLE_FLASH_TIME = 0.12;
const PARTICLE_BEAM_SPARK_DURATION = 0.35;

export function drawParticleBeam(ctx: CanvasRenderingContext2D, beam: ParticleBeam): void {
  const directionX = Math.sin(beam.angle);
  const directionY = -Math.cos(beam.angle);

  // The trail is as long as it can be, but no longer than the way the beam has come. Once the beam has stopped it catches up with the head.
  const traveled = Math.hypot(beam.x - beam.originX, beam.y - beam.originY);
  const fade = beam.stoppedFor === null ? 1 : Math.max(0, 1 - beam.stoppedFor / PARTICLE_BEAM_STOP_FADE_TIME);
  const trail = Math.min(PARTICLE_BEAM_TRAIL_LENGTH, traveled) * fade;
  const tailX = beam.x - directionX * trail;
  const tailY = beam.y - directionY * trail;

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  if (fade > 0) {
    // The streak: a wide soft glow and a thin white core, both brightest at the head
    const streak = ctx.createLinearGradient(tailX, tailY, beam.x, beam.y);
    streak.addColorStop(0, `rgba(${PARTICLE_BEAM_COLOR}, 0)`);
    streak.addColorStop(0.7, `rgba(${PARTICLE_BEAM_COLOR}, ${0.45 * fade})`);
    streak.addColorStop(1, `rgba(255, 255, 255, ${fade})`);

    ctx.lineCap = 'round';
    ctx.strokeStyle = streak;
    for (const width of [11, 3.5]) {
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(tailX, tailY);
      ctx.lineTo(beam.x, beam.y);
      ctx.stroke();
    }

    // Particles flung out of the streak
    ctx.fillStyle = `rgba(255, 255, 255, ${0.7 * fade})`;
    for (let i = 0; i < PARTICLE_BEAM_TRAIL_PARTICLES; i++) {
      const t = (i + hash(i + beam.originX)) / PARTICLE_BEAM_TRAIL_PARTICLES;
      const side = (hash(i * 3.7 + beam.originY) - 0.5) * 10 * t;
      ctx.beginPath();
      ctx.arc(
        tailX + (beam.x - tailX) * t - directionY * side,
        tailY + (beam.y - tailY) * t + directionX * side,
        0.8 + 1.4 * hash(i * 1.9),
        0,
        Math.PI * 2
      );
      ctx.fill();
    }

    // The head
    const head = ctx.createRadialGradient(beam.x, beam.y, 0, beam.x, beam.y, 17);
    head.addColorStop(0, `rgba(255, 255, 255, ${0.95 * fade})`);
    head.addColorStop(0.35, `rgba(${PARTICLE_BEAM_COLOR}, ${0.6 * fade})`);
    head.addColorStop(1, `rgba(${PARTICLE_BEAM_COLOR}, 0)`);
    ctx.fillStyle = head;
    ctx.beginPath();
    ctx.arc(beam.x, beam.y, 17, 0, Math.PI * 2);
    ctx.fill();
  }

  // The flash at the emitter, as it is fired
  if (beam.age < PARTICLE_BEAM_MUZZLE_FLASH_TIME) {
    const t = beam.age / PARTICLE_BEAM_MUZZLE_FLASH_TIME;
    const flash = ctx.createRadialGradient(beam.originX, beam.originY, 0, beam.originX, beam.originY, 24);
    flash.addColorStop(0, `rgba(255, 255, 255, ${0.9 * (1 - t)})`);
    flash.addColorStop(1, `rgba(${PARTICLE_BEAM_COLOR}, 0)`);
    ctx.fillStyle = flash;
    ctx.beginPath();
    ctx.arc(beam.originX, beam.originY, 24, 0, Math.PI * 2);
    ctx.fill();
  }

  for (const spark of beam.sparks) {
    drawSpark(ctx, spark);
  }

  ctx.restore();
}

/** A burst of light where the beam cut an asteroid: a flash and a few rays. */
function drawSpark(ctx: CanvasRenderingContext2D, spark: BeamSpark): void {
  const t = spark.age / PARTICLE_BEAM_SPARK_DURATION;
  const radius = 10 + 26 * t;
  const alpha = (1 - t) ** 1.5;

  const flash = ctx.createRadialGradient(spark.x, spark.y, 0, spark.x, spark.y, radius);
  flash.addColorStop(0, `rgba(255, 255, 255, ${0.9 * alpha})`);
  flash.addColorStop(0.4, `rgba(${PARTICLE_BEAM_COLOR}, ${0.5 * alpha})`);
  flash.addColorStop(1, `rgba(${PARTICLE_BEAM_COLOR}, 0)`);
  ctx.fillStyle = flash;
  ctx.beginPath();
  ctx.arc(spark.x, spark.y, radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.lineCap = 'round';
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
  ctx.beginPath();
  for (let i = 0; i < 7; i++) {
    const angle = hash(i + spark.x) * Math.PI * 2;
    ctx.moveTo(spark.x + Math.cos(angle) * radius * 0.4, spark.y + Math.sin(angle) * radius * 0.4);
    ctx.lineTo(spark.x + Math.cos(angle) * radius * 1.3, spark.y + Math.sin(angle) * radius * 1.3);
  }
  ctx.stroke();
}
