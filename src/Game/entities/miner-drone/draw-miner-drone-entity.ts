import { AbilityClass, abilityGlobalConstants, spaceshipGlobalConstants } from 'spaceship-survival-3/Game/spaceships';
import { hash, withAlpha } from 'spaceship-survival-3/Game/utils';
import { entityGlobalConstants } from '../entity-global-constants';
import { MinerDrone } from './miner-drone-entity';

const MINER_DRONE_DEPLOY_TIME = 0.35; // seconds of the animation as it is dropped off

const DRONE_FLASH_COLOR = '#ffffff';
const DRONE_SPIKE_COLOR = '#1e1e2a';
const DRONE_OUTER_BODY_COLOR = '#2c2f3a';
const DRONE_INNER_BODY_COLOR = '#7b7f8c';
const DRONE_RING_COLOR_STILL = '#b9a2ff';
const DRONE_RING_COLOR_DRILLING = '#ffb86b';
const DRONE_CORE_COLOR_CHARGED = '#95fff8';
const DRONE_CORE_COLOR_UNCHARGED = DRONE_OUTER_BODY_COLOR;

const DRONE_PARTICLE_BEAM_EMITTER_DISTANCE = 0.8;
const DRONE_PARTICLE_BEAM_EMITTER_RADIUS = 0.12;

export function drawMinerDrone(ctx: CanvasRenderingContext2D, drone: MinerDrone): void {
  const r = drone.r;
  const bob = drone.isDrilling ? 0 : Math.sin(drone.age * 3) * 1.5;

  ctx.save();
  ctx.translate(drone.x, drone.y + bob);

  // The flash as it is dropped off
  if (drone.age < MINER_DRONE_DEPLOY_TIME * 1.5) {
    const t = drone.age / (MINER_DRONE_DEPLOY_TIME * 1.5);
    ctx.beginPath();
    ctx.arc(0, 0, r * (1 + 1.6 * t), 0, Math.PI * 2);
    ctx.lineWidth = 3 * (1 - t);
    ctx.strokeStyle = withAlpha(DRONE_FLASH_COLOR, 0.8 * (1 - t));
    ctx.stroke();
  }

  // The flame that pushes a drilling drone up, behind it
  if (drone.isDrilling) {
    const length = 20 + 8 * Math.sin(drone.age * 45);
    const flame = ctx.createLinearGradient(0, r * 0.6, 0, r * 0.6 + length);
    flame.addColorStop(0, 'rgba(255, 240, 180, 0.95)');
    flame.addColorStop(0.5, 'rgba(255, 150, 40, 0.75)');
    flame.addColorStop(1, 'rgba(255, 90, 0, 0)');
    ctx.fillStyle = flame;
    ctx.beginPath();
    ctx.moveTo(-r * 0.4, r * 0.6);
    ctx.lineTo(0, r * 0.6 + length);
    ctx.lineTo(r * 0.4, r * 0.6);
    ctx.closePath();
    ctx.fill();
  }

  // Sparks and dust thrown off the front while it bores into an asteroid
  if (drone.timeSinceLastDrill < entityGlobalConstants.minerDrone.drillStopTime) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 14; i++) {
      const phase = (drone.age * 7 + hash(i)) % 1;
      const angle = -Math.PI / 2 + (hash(i * 2.3) - 0.5) * 2.2;
      const distance = r * (0.9 + 2.2 * phase);
      ctx.fillStyle = i % 3 === 0 ? `rgba(255, 220, 140, ${1 - phase})` : `rgba(190, 160, 130, ${0.8 * (1 - phase)})`;
      ctx.beginPath();
      ctx.arc(Math.cos(angle) * distance, Math.sin(angle) * distance, 1 + 1.6 * (1 - phase), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  const scale = getDeployScale(drone.age);
  ctx.scale(scale, scale);
  ctx.lineJoin = 'round';

  // The spikes
  ctx.save();
  ctx.rotate(drone.teethAngle);
  ctx.fillStyle = DRONE_SPIKE_COLOR;
  for (let i = 0; i < 8; i++) {
    ctx.rotate(Math.PI / 4);
    ctx.beginPath();
    ctx.moveTo(r * 0.78, -r * 0.22);
    ctx.lineTo(r * 1.22, 0);
    ctx.lineTo(r * 0.78, r * 0.22);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // The body
  const body = ctx.createRadialGradient(-r * 0.3, -r * 0.35, 0, 0, 0, r);
  body.addColorStop(0, DRONE_INNER_BODY_COLOR);
  body.addColorStop(1, DRONE_OUTER_BODY_COLOR);
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.88, 0, Math.PI * 2);
  ctx.fillStyle = body;
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.5)';
  ctx.stroke();

  // A ring indicating if the drone is drilling or not
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.5, 0, Math.PI * 2);
  ctx.lineWidth = 2.4;
  ctx.strokeStyle = drone.isDrilling ? DRONE_RING_COLOR_DRILLING : DRONE_RING_COLOR_STILL;
  ctx.stroke();

  // The core, and the three beam nozzles on its front
  const core = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 0.4);
  core.addColorStop(0, drone.isCharged ? DRONE_CORE_COLOR_CHARGED : DRONE_CORE_COLOR_UNCHARGED);
  core.addColorStop(1, 'rgba(185, 162, 255, 0)');
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.4, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = spaceshipGlobalConstants.particleBeamEmitter.color;
  for (const angle of [
    -abilityGlobalConstants[AbilityClass.MINER].w.particleBeamSideAngle,
    0,
    abilityGlobalConstants[AbilityClass.MINER].w.particleBeamSideAngle
  ]) {
    const distance = DRONE_PARTICLE_BEAM_EMITTER_DISTANCE * drone.r;
    const x = Math.cos(angle - Math.PI / 2) * distance;
    const y = Math.sin(angle - Math.PI / 2) * distance;

    ctx.beginPath();
    ctx.arc(x, y, drone.r * DRONE_PARTICLE_BEAM_EMITTER_RADIUS, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();

  // A dot for each charge left, in an arc under the drone
  if (!drone.isDrilling) {
    ctx.save();
    ctx.translate(drone.x, drone.y + bob);
    ctx.fillStyle = '#ffcf5a';
    for (let i = 0; i < drone.durability; i++) {
      const x = (i - (drone.durability - 1) / 2) * 7;
      ctx.beginPath();
      ctx.arc(x, r + 8, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

/** 0 to 1 over the deploy animation, with a little overshoot at the end. */
function getDeployScale(age: number): number {
  const t = Math.min(1, age / MINER_DRONE_DEPLOY_TIME);
  const back = 1.70158;
  return 1 + (back + 1) * (t - 1) ** 3 + back * (t - 1) ** 2;
}
