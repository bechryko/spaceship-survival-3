import { GAME_HEIGHT } from '../game-size';
import {
  between,
  boundingRadius,
  clamp01,
  easeOutBack,
  hash,
  mixColors,
  polygonPath,
  smoothstep,
  teardropPath,
  withAlpha
} from '../utils';
import { visualEffectGlobalConstants } from '../visual-effects';
import { AbilityClass, abilityGlobalConstants } from './abilities';
import { drawCraftsmenShipReturningWings } from './class-specific';
import type { Spaceship } from './spaceship';
import { findEffect, SpaceshipEffect, SpaceshipEffectType } from './spaceship-effects';
import { spaceshipGlobalConstants } from './spaceship-global-constants';
import type { SpaceshipShapeExtra } from './spaceship-hitbox';

const TELEPORT_GHOST_ALPHA = 0.15; // how visible the ship is while it is in transit

export function drawSpaceships(ctx: CanvasRenderingContext2D, spaceships: Spaceship[], time: number): void {
  for (const spaceship of spaceships) {
    if (!spaceship.alive) {
      drawDestroyedSpaceshipIndicator(ctx, spaceship);
      continue;
    }

    ctx.save();
    ctx.translate(spaceship.x, spaceship.y);

    // A teleported ship is only a faint ghost until its arrival, then it fades in
    const teleportingEffect = findEffect(spaceship, SpaceshipEffectType.TELEPORTING);
    if (teleportingEffect) {
      const fadeIn = smoothstep(
        teleportingEffect.duration - visualEffectGlobalConstants.teleport.shipFadeInTime,
        teleportingEffect.duration,
        teleportingEffect.age
      );
      ctx.globalAlpha = TELEPORT_GHOST_ALPHA + (1 - TELEPORT_GHOST_ALPHA) * fadeIn;
    }

    drawFlame(ctx, spaceship, time);

    const { hull, spine, cockpit, panels, lights } = spaceship.shape;

    if (spaceship.abilities.profile.abilityClass === AbilityClass.CRAFTSMEN) {
      drawCraftsmenShipReturningWings(ctx, spaceship);
    }

    // Hull
    ctx.beginPath();
    polygonPath(ctx, hull);
    ctx.closePath();
    ctx.fillStyle = spaceship.color;
    ctx.fill();
    ctx.lineJoin = 'round';
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = withAlpha('#000000', 0.4);
    ctx.stroke();

    // Panels
    ctx.fillStyle = withAlpha('#000000', 0.2);
    for (const panel of panels ?? []) {
      ctx.beginPath();
      polygonPath(ctx, panel);
      ctx.closePath();
      ctx.fill();
    }

    // Spine
    if (spine) {
      ctx.beginPath();
      polygonPath(ctx, spine);
      ctx.strokeStyle = withAlpha('#ffffff', 0.25);
      ctx.stroke();
    }

    // Sensor lights
    ctx.fillStyle = '#7fe8ff';
    for (const [x, y] of lights ?? []) {
      ctx.beginPath();
      ctx.arc(x, y, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Cockpit
    ctx.fillStyle = '#bde0fe';
    ctx.beginPath();
    ctx.ellipse(cockpit.cx, cockpit.cy, cockpit.rx, cockpit.ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(
      cockpit.cx - cockpit.rx * 0.3,
      cockpit.cy - cockpit.ry * 0.35,
      cockpit.rx * 0.35,
      cockpit.ry * 0.3,
      0,
      0,
      Math.PI * 2
    );
    ctx.fillStyle = withAlpha('#ffffff', 0.55);
    ctx.fill();

    if (spaceship.shape.extras) {
      drawSpaceshipShapeExtras(ctx, spaceship.shape.extras, time);
    }

    ctx.restore();

    const shieldEffect = findEffect(spaceship, SpaceshipEffectType.SHIELD);
    if (shieldEffect) {
      drawShield(ctx, spaceship, shieldEffect);
    }

    const armorEffect = findEffect(spaceship, SpaceshipEffectType.ARMOR_OVERLOAD);
    if (armorEffect) {
      drawArmorOverload(ctx, spaceship, armorEffect);
    }

    const overloadedEnginesEffect = findEffect(spaceship, SpaceshipEffectType.OVERLOADED_ENGINES);
    if (overloadedEnginesEffect) {
      drawEngineOverloadHeat(ctx, spaceship, overloadedEnginesEffect);
    }

    const scavengeEffect = findEffect(spaceship, SpaceshipEffectType.SCAVENGE);
    if (scavengeEffect) {
      drawScavengeGlow(ctx, spaceship, scavengeEffect);
    }
  }
}

function drawSpaceshipShapeExtras(ctx: CanvasRenderingContext2D, extras: SpaceshipShapeExtra[], time: number): void {
  for (const extra of extras) {
    switch (extra.type) {
      case 'dot':
        ctx.fillStyle = extra.color;

        ctx.beginPath();
        ctx.arc(extra.x, extra.y, extra.r, 0, Math.PI * 2);
        ctx.fill();
        break;
      case 'dome':
        ctx.save();
        ctx.translate(extra.x, extra.y);

        // The ground, and what grows on it, kept inside the dome
        ctx.save();
        ctx.beginPath();
        ctx.arc(0, 0, extra.r - 0.4, 0, Math.PI * 2);
        ctx.clip();
        fillCircle(ctx, 0, 0, extra.r, extra.floorColor);

        switch (extra.kind) {
          case 'canopy':
            drawCanopy(ctx, extra.r, time);
            break;
          case 'crops':
            drawCrops(ctx, extra.r, time);
            break;
          case 'animals':
            drawAnimals(ctx, extra.r);
            break;
          case 'lab':
            drawLab(ctx, extra.r, time);
            break;
          case 'flowers':
            drawFlowers(ctx, extra.r, time);
            break;
        }
        ctx.restore();

        drawGlass(ctx, extra.r);
        ctx.restore();
        break;
    }
  }
}

// =====================================================================================
// Biogenesis ship domes
// =====================================================================================

function fillCircle(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number, color: string): void {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

/** A tree seen from above: rings of leafy blobs, darker underneath, with fruit. It sways a little. */
function drawCanopy(ctx: CanvasRenderingContext2D, r: number, time: number): void {
  ctx.rotate(Math.sin(time * 0.8) * 0.04);

  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    fillCircle(ctx, Math.cos(angle) * r * 0.52, Math.sin(angle) * r * 0.52, r * 0.36, '#2f8a3e');
  }
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2 + 0.5;
    fillCircle(ctx, Math.cos(angle) * r * 0.3, Math.sin(angle) * r * 0.3, r * 0.3, '#47ad55');
  }
  fillCircle(ctx, 0, 0, r * 0.26, '#6fd17a');
  fillCircle(ctx, -r * 0.06, -r * 0.08, r * 0.12, '#9be8a0');

  // Fruit
  const fruit: [number, number, string][] = [
    [0.5, -0.3, '#ff5a4d'],
    [-0.45, 0.35, '#ffb03b'],
    [0.2, 0.55, '#ff5a4d'],
    [-0.3, -0.55, '#ffb03b'],
    [0.62, 0.2, '#ff5a4d']
  ];
  for (const [x, y, color] of fruit) {
    fillCircle(ctx, x * r, y * r, r * 0.07, color);
  }
}

/** Rows of crops: tufts of green and gold in lines across a field of soil. */
function drawCrops(ctx: CanvasRenderingContext2D, r: number, time: number): void {
  for (let row = -2; row <= 2; row++) {
    const y = row * r * 0.34;
    ctx.beginPath();
    ctx.moveTo(-r, y);
    ctx.lineTo(r, y);
    ctx.lineWidth = r * 0.07;
    ctx.strokeStyle = withAlpha('#3c280f', 0.6);
    ctx.stroke();

    for (let i = -4; i <= 4; i++) {
      const sway = Math.sin(time * 1.5 + i + row) * r * 0.02;
      fillCircle(ctx, i * r * 0.26 + sway, y - r * 0.05, r * 0.11, (i + row) % 2 === 0 ? '#6cbf4a' : '#e8c64a');
    }
  }
}

/** Animals on grass: a few round sheep with dark faces, and a brown cow. */
function drawAnimals(ctx: CanvasRenderingContext2D, r: number): void {
  const sheep: [number, number][] = [
    [-0.4, -0.3],
    [0.35, -0.05],
    [-0.15, 0.42]
  ];

  for (const [x, y] of sheep) {
    ctx.beginPath();
    ctx.ellipse(x * r, y * r, r * 0.24, r * 0.17, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#f4efe2';
    ctx.fill();
    fillCircle(ctx, (x + 0.2) * r, y * r - r * 0.02, r * 0.08, '#3a3a40');
  }

  ctx.beginPath();
  ctx.ellipse(0.42 * r, 0.45 * r, r * 0.2, r * 0.13, 0.3, 0, Math.PI * 2);
  ctx.fillStyle = '#9a6a3a';
  ctx.fill();
  fillCircle(ctx, 0.58 * r, 0.5 * r, r * 0.07, '#5a3a1a');
}

/** The lab: mutant plants that glow, with bubbles. The glow pulses. */
function drawLab(ctx: CanvasRenderingContext2D, r: number, time: number): void {
  const pulse = 0.65 + 0.35 * Math.sin(time * 3);

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
  glow.addColorStop(0, withAlpha('#b677ff', 0.55 * pulse));
  glow.addColorStop(1, withAlpha('#6ee6ff', 0));
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const plants: [number, number, string][] = [
    [-0.35, -0.2, '#c58cff'],
    [0.3, -0.35, '#6ef0ff'],
    [0.1, 0.25, '#ff7ad9'],
    [-0.4, 0.4, '#6ef0ff']
  ];
  for (const [x, y, color] of plants) {
    ctx.save();
    ctx.translate(x * r, y * r);
    ctx.rotate(x * 3 + time * 0.3);
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let spike = 0; spike < 10; spike++) {
      const reach = spike % 2 === 0 ? r * 0.3 : r * 0.12;
      const angle = (spike / 10) * Math.PI * 2;
      if (spike === 0) ctx.moveTo(Math.cos(angle) * reach, Math.sin(angle) * reach);
      else ctx.lineTo(Math.cos(angle) * reach, Math.sin(angle) * reach);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  ctx.fillStyle = withAlpha('#dcfaff', 0.7);
  for (const [x, y, size] of [
    [0.5, 0.1, 0.07],
    [-0.1, -0.5, 0.05],
    [0.0, 0.0, 0.06]
  ]) {
    ctx.beginPath();
    ctx.arc(x * r, y * r - Math.sin(time * 2 + x * 9) * r * 0.04, size * r, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Flowers on a green meadow: small blooms in pink, yellow and white among leaves. */
function drawFlowers(ctx: CanvasRenderingContext2D, r: number, time: number): void {
  for (let i = 0; i < 5; i++) {
    const angle = i * 1.9;
    ctx.beginPath();
    ctx.ellipse(Math.cos(angle) * r * 0.5, Math.sin(angle) * r * 0.5, r * 0.22, r * 0.09, angle, 0, Math.PI * 2);
    ctx.fillStyle = '#2f8a3e';
    ctx.fill();
  }

  const colors = ['#ff8fb8', '#ffe066', '#ffffff', '#ff8fb8', '#ffe066'];
  for (let i = 0; i < 10; i++) {
    const angle = i * 2.4;
    const distance = r * (0.15 + 0.07 * i);
    const bob = Math.sin(time * 2 + i) * r * 0.02;
    fillCircle(ctx, Math.cos(angle) * distance, Math.sin(angle) * distance + bob, r * 0.13, colors[i % colors.length]);
    fillCircle(ctx, Math.cos(angle) * distance, Math.sin(angle) * distance + bob, r * 0.05, '#c98a1a');
  }
}

/** The glass of a dome over what is inside it: a faint tint that is stronger at the edge, a shine, and the metal rim. */
function drawGlass(ctx: CanvasRenderingContext2D, r: number): void {
  const glass = ctx.createRadialGradient(0, 0, r * 0.3, 0, 0, r);
  glass.addColorStop(0, withAlpha('#c8f0ff', 0.06));
  glass.addColorStop(1, withAlpha('#a0e1ff', 0.4));
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = glass;
  ctx.fill();

  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.74, Math.PI * 1.08, Math.PI * 1.55);
  ctx.lineWidth = r * 0.14;
  ctx.strokeStyle = withAlpha('#ffffff', 0.65);
  ctx.stroke();
  fillCircle(ctx, r * 0.4, r * 0.44, r * 0.07, withAlpha('#ffffff', 0.45));

  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = withAlpha('#192d37', 0.75);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, r - 0.9, 0, Math.PI * 2);
  ctx.lineWidth = 0.7;
  ctx.strokeStyle = withAlpha('#dcf5ff', 0.55);
  ctx.stroke();
}

const DESTROYED_SPACESHIP_INDICATOR_MARGIN = 5;
const DESTROYED_SPACESHIP_INDICATOR_SIZE = 15;
const DESTROYED_SPACESHIP_INDICATOR_OUTLINE_COLOR = '#000000';
const DESTROYED_SPACESHIP_INDICATOR_OUTLINE_WIDTH = 2;

function drawDestroyedSpaceshipIndicator(ctx: CanvasRenderingContext2D, destroyedSpaceship: Spaceship): void {
  const host = destroyedSpaceship.host;
  if (!host) {
    return;
  }

  ctx.save();

  ctx.beginPath();
  ctx.moveTo(host.x, GAME_HEIGHT - DESTROYED_SPACESHIP_INDICATOR_MARGIN - DESTROYED_SPACESHIP_INDICATOR_SIZE);
  ctx.lineTo(host.x + DESTROYED_SPACESHIP_INDICATOR_SIZE, GAME_HEIGHT - DESTROYED_SPACESHIP_INDICATOR_MARGIN);
  ctx.lineTo(host.x - DESTROYED_SPACESHIP_INDICATOR_SIZE, GAME_HEIGHT - DESTROYED_SPACESHIP_INDICATOR_MARGIN);
  ctx.closePath();
  ctx.strokeStyle = DESTROYED_SPACESHIP_INDICATOR_OUTLINE_COLOR;
  ctx.lineWidth = DESTROYED_SPACESHIP_INDICATOR_OUTLINE_WIDTH;
  ctx.stroke();
  ctx.fillStyle = destroyedSpaceship.color;
  ctx.fill();

  ctx.restore();
}

const NORMAL_FLAME_COLOR = '#ffb703';
const FLAME_END_COLOR = '#3c8cff';

function drawFlame(ctx: CanvasRenderingContext2D, spaceship: Spaceship, time: number): void {
  const isBoostedFlame = Boolean(findEffect(spaceship, SpaceshipEffectType.ENGINE_BOOST));
  const overloadedEnginesEffect = findEffect(spaceship, SpaceshipEffectType.OVERLOADED_ENGINES);
  const { engines } = spaceship.shape;
  const flameHalfWidth = spaceship.shape.flameWidth / 2;

  engines.forEach((engine, engineIndex) => {
    const [x, y] = engine;

    if (overloadedEnginesEffect) {
      drawOverloadedFlame(ctx, x, y, time + engineIndex, flameHalfWidth, overloadedEnginesEffect);
      return;
    }

    if (!isBoostedFlame) {
      const flameSize = between(12, 20, { floor: false, seed: time });

      // Glow behind the flame
      const glow = ctx.createRadialGradient(x, y + 4, 0, x, y + 4, flameSize);
      glow.addColorStop(0, withAlpha(NORMAL_FLAME_COLOR, 0.35));
      glow.addColorStop(1, withAlpha(FLAME_END_COLOR, 0));
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(x, y + 4, flameSize, 0, Math.PI * 2);
      ctx.fill();

      // Flickering flame
      ctx.fillStyle = NORMAL_FLAME_COLOR;
      ctx.beginPath();
      ctx.moveTo(x - flameHalfWidth, y);
      ctx.lineTo(x, y + flameSize);
      ctx.lineTo(x + flameHalfWidth, y);
      ctx.closePath();
      ctx.fill();
    } else {
      const { boostedFlameMaxLength, boostedFlameFlicker } = abilityGlobalConstants[AbilityClass.CRUISER].q;
      const flameBaseLength = boostedFlameMaxLength - boostedFlameFlicker;

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      const phase = hash(time + engineIndex);
      const thrust = between(0.55, 1, { floor: false, seed: time });

      // Glow behind the flame
      const glowRadius = 14 + 12 * thrust;
      const glow = ctx.createRadialGradient(x, y + 4, 0, x, y + 4, glowRadius);
      glow.addColorStop(0, withAlpha(spaceshipGlobalConstants.engineBoost.flameColor, 0.35 + 0.25 * thrust));
      glow.addColorStop(1, withAlpha(FLAME_END_COLOR, 0));
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(x, y + 4, glowRadius, 0, Math.PI * 2);
      ctx.fill();

      // Flame
      const flicker = 0.85 + 0.15 * Math.sin(phase * 45) + 0.08 * Math.sin(phase * 93);
      const length = (flameBaseLength + boostedFlameFlicker * thrust) * flicker;
      const halfWidth = flameHalfWidth + 1.5 * thrust;
      const body = ctx.createLinearGradient(x, y, x, y + length);
      body.addColorStop(0, withAlpha(spaceshipGlobalConstants.engineBoost.flameCoreColor, 0.95));
      body.addColorStop(0.5, withAlpha(spaceshipGlobalConstants.engineBoost.flameColor, 0.7));
      body.addColorStop(1, withAlpha(FLAME_END_COLOR, 0));
      ctx.fillStyle = body;
      teardropPath(ctx, x, y, halfWidth, length);
      ctx.fill();

      // Sparks drifting backwards and fading out
      const sparkCount = 5;
      const trail = 40 + 30 * thrust;
      for (let k = 0; k < sparkCount; k++) {
        const t = (((phase * 1.8 + k / sparkCount) % 1) + 1) % 1;
        const sx = x + between(-0.5, 0.5, { floor: false, seed: time + 1 }) * 10 * t;
        const sy = y + length * 0.5 + t * trail;

        ctx.fillStyle = withAlpha('#beebff', (1 - t) * 0.75 * thrust);
        ctx.beginPath();
        ctx.arc(sx, sy, 0.5 + 1.4 * (1 - t), 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
  });
}

const SHIELD_APPEAR_TIME = 0.25;
const SHIELD_FADE_TIME = 0.5;
const SHIELD_WARNING_TIME = 0.6;

function drawShield(ctx: CanvasRenderingContext2D, spaceship: Spaceship, effect: SpaceshipEffect): void {
  const elapsed = effect.age;
  const timeLeft = effect.duration - elapsed;
  const appear = easeOutBack(clamp01(elapsed / SHIELD_APPEAR_TIME));
  const fade = clamp01(timeLeft / SHIELD_FADE_TIME);
  const flicker = timeLeft < SHIELD_WARNING_TIME && Math.sin(timeLeft * 45) < 0 ? 0.5 : 1;
  const alpha = fade * flicker;
  const radius = boundingRadius(spaceship.shape.hull) * appear;
  if (radius < 1) {
    return;
  }

  ctx.save();
  ctx.translate(spaceship.x, spaceship.y);
  ctx.globalCompositeOperation = 'lighter';

  // Body
  const body = ctx.createRadialGradient(0, 0, radius * 0.2, 0, 0, radius);
  body.addColorStop(0, withAlpha('#5ac8ff', 0));
  body.addColorStop(0.7, withAlpha('#5ac8ff', 0.05 * alpha));
  body.addColorStop(0.92, withAlpha('#78dcff', 0.25 * alpha));
  body.addColorStop(1, withAlpha('#c8f5ff', 0.5 * alpha));
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();

  const size = radius / 3; // hexagon corner distance
  const spin = elapsed * 0.35;
  const sweep = elapsed * 2.4;

  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.clip();
  ctx.rotate(spin);
  ctx.lineWidth = 1;

  for (let q = -4; q <= 4; q++) {
    for (let r = -4; r <= 4; r++) {
      const cx = size * Math.sqrt(3) * (q + r / 2);
      const cy = size * 1.5 * r;
      if (cx ** 2 + cy ** 2 > (radius + size) ** 2) {
        continue;
      }

      // Hexagons the sweep is passing over light up
      const glow = Math.max(0, Math.cos(Math.atan2(cy, cx) + spin - sweep)) ** 6;
      ctx.strokeStyle = withAlpha('#aaebff', (0.07 + 0.4 * glow) * alpha);

      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = Math.PI / 6 + (i * Math.PI) / 3;
        const px = cx + Math.cos(a) * size;
        const py = cy + Math.sin(a) * size;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
    }
  }

  ctx.restore();

  // Rim
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.lineWidth = 2;
  ctx.strokeStyle = withAlpha('#bef0ff', 0.85 * alpha);
  ctx.stroke();

  // Highlight on the upper left of the bubble
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.88, -2.5, -1.8);
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.strokeStyle = withAlpha('#ffffff', 0.55 * alpha);
  ctx.stroke();

  ctx.restore();
}

// =====================================================================================
// Armor Overload: plating around the hull that heats up before it runs out
// =====================================================================================

const ARMOR_COLOR = '#c8d7e6';
const ARMOR_HOT_COLOR = '#ff963c';
const ARMOR_HIGHLIGHT_COLOR = '#ffffff';
const ARMOR_APPEAR_TIME = 0.2;
const ARMOR_OVERHEAT_FRACTION = 0.25; // the armor glows hot and flickers for this part of its duration, before it runs out
const ARMOR_FLICKER_BASE_RATE = 30;
const ARMOR_FLICKER_HEAT_RATE = 30;
const ARMOR_FLICKER_ALPHA = 0.55;
const ARMOR_SCALE = 1.22; // of the hull
const ARMOR_BODY_ALPHA = 0.1;
const ARMOR_GLOW_RADIUS = 1.9; // in hull radii
const ARMOR_GLOW_INNER_ALPHA = 0.12;
const ARMOR_GLOW_OUTER_ALPHA = 0.2;
const ARMOR_PLATE_LENGTH = 9;
const ARMOR_PLATE_GAP = 4;
const ARMOR_PLATE_SPEED = 18;
const ARMOR_PLATE_WIDTH = 2.5;
const ARMOR_PLATE_ALPHA = 0.9;
const ARMOR_RIM_WIDTH = 1;
const ARMOR_RIM_ALPHA = 0.35;

function drawArmorOverload(ctx: CanvasRenderingContext2D, spaceship: Spaceship, effect: SpaceshipEffect): void {
  const timeLeft = effect.duration - effect.age;
  const appear = easeOutBack(clamp01(effect.age / ARMOR_APPEAR_TIME));
  const scale = ARMOR_SCALE * appear;
  if (scale < 0.05) {
    return;
  }

  const heat = 1 - clamp01(timeLeft / (effect.duration * ARMOR_OVERHEAT_FRACTION));
  const flickerRate = ARMOR_FLICKER_BASE_RATE + ARMOR_FLICKER_HEAT_RATE * heat;
  const alpha = heat > 0 && Math.sin(timeLeft * flickerRate) < 0 ? ARMOR_FLICKER_ALPHA : 1;
  const color = mixColors(ARMOR_COLOR, ARMOR_HOT_COLOR, heat);
  const { hull } = spaceship.shape;

  ctx.save();
  ctx.translate(spaceship.x, spaceship.y);
  ctx.globalCompositeOperation = 'lighter';

  // Glow just outside the plating
  const glowRadius = boundingRadius(hull) * ARMOR_GLOW_RADIUS * appear;
  const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, Math.max(glowRadius, 1));
  glow.addColorStop(0, withAlpha(color, 0));
  glow.addColorStop(0.55, withAlpha(color, ARMOR_GLOW_INNER_ALPHA * alpha));
  glow.addColorStop(0.8, withAlpha(color, ARMOR_GLOW_OUTER_ALPHA * alpha));
  glow.addColorStop(1, withAlpha(color, 0));
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, glowRadius, 0, Math.PI * 2);
  ctx.fill();

  // The plating follows the shape of the hull
  ctx.scale(scale, scale);
  ctx.beginPath();
  polygonPath(ctx, hull);
  ctx.closePath();
  ctx.fillStyle = withAlpha(color, ARMOR_BODY_ALPHA * alpha);
  ctx.fill();

  // Plates crawling along the edge
  ctx.lineJoin = 'round';
  ctx.lineWidth = ARMOR_PLATE_WIDTH / scale;
  ctx.setLineDash([ARMOR_PLATE_LENGTH / scale, ARMOR_PLATE_GAP / scale]);
  ctx.lineDashOffset = -(effect.age * ARMOR_PLATE_SPEED) / scale;
  ctx.strokeStyle = withAlpha(color, ARMOR_PLATE_ALPHA * alpha);
  ctx.stroke();

  ctx.setLineDash([]);
  ctx.lineWidth = ARMOR_RIM_WIDTH / scale;
  ctx.strokeStyle = withAlpha(ARMOR_HIGHLIGHT_COLOR, ARMOR_RIM_ALPHA * alpha);
  ctx.stroke();

  ctx.restore();
}

// =====================================================================================
// Overloaded engines: a red-hot flame, and a glow of heat on the hull
// =====================================================================================

const OVERLOAD_RAMP_IN_TIME = 0.15;
const OVERLOAD_RAMP_OUT_TIME = 0.3;

const OVERLOAD_FLAME_MIN_THRUST = 0.6;
const OVERLOAD_FLAME_GLOW_BASE_RADIUS = 16;
const OVERLOAD_FLAME_GLOW_THRUST_RADIUS = 14;
const OVERLOAD_FLAME_GLOW_ALPHA = 0.45;
const OVERLOAD_FLAME_BASE_LENGTH = 18;
const OVERLOAD_FLAME_THRUST_LENGTH = 18;
const OVERLOAD_FLAME_THRUST_WIDTH_GROWTH = 0.5; // of the regular flame width
const OVERLOAD_FLAME_MIN_SIZE = 0.5; // of the full flame, when it ramps in and out
const OVERLOAD_FLAME_FLICKER_RATE = 70;
const OVERLOAD_FLAME_FAST_FLICKER_RATE = 131;
const OVERLOAD_SPARK_COUNT = 7;
const OVERLOAD_SPARK_SIDEWAYS_DISTANCE = 14;
const OVERLOAD_SPARK_BASE_TRAIL = 50;
const OVERLOAD_SPARK_THRUST_TRAIL = 30;

const OVERLOAD_HEAT_PULSE_RATE = 18;
const OVERLOAD_HEAT_GLOW_RADIUS = 1.5; // in hull radii
const OVERLOAD_HEAT_GLOW_Y_OFFSET = 0.45; // in hull radii, towards the engines
const OVERLOAD_HEAT_GLOW_BASE_ALPHA = 0.3;
const OVERLOAD_HEAT_GLOW_PULSE_ALPHA = 0.2;
const OVERLOAD_HEAT_OUTLINE_SCALE = 1.04;
const OVERLOAD_HEAT_OUTLINE_WIDTH = 2;
const OVERLOAD_HEAT_OUTLINE_BASE_ALPHA = 0.25;
const OVERLOAD_HEAT_OUTLINE_PULSE_ALPHA = 0.35;

const OVERLOAD_GLOW_COLOR = '#ff501e';
const OVERLOAD_OUTLINE_COLOR = '#ff6e32';
const OVERLOAD_SPARK_COLOR = '#ffbe5a';
const OVERLOAD_FLAME_CORE_COLOR = '#fff5d2';
const OVERLOAD_FLAME_MIDDLE_COLOR = '#ff8c32';
const OVERLOAD_FLAME_TIP_COLOR = '#d22814';

function getOverloadRamp(effect: SpaceshipEffect, rampInTime: number): number {
  return clamp01(effect.age / rampInTime) * clamp01((effect.duration - effect.age) / OVERLOAD_RAMP_OUT_TIME);
}

/** Draws the flame of one engine, instead of its regular flame. The time is offset per engine so they do not flicker in sync. */
function drawOverloadedFlame(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number,
  flameHalfWidth: number,
  effect: SpaceshipEffect
): void {
  const ramp = getOverloadRamp(effect, OVERLOAD_RAMP_IN_TIME);
  const size = OVERLOAD_FLAME_MIN_SIZE + (1 - OVERLOAD_FLAME_MIN_SIZE) * ramp;
  const phase = hash(time);
  const thrust = between(OVERLOAD_FLAME_MIN_THRUST, 1, { floor: false, seed: time });

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  // Glow behind the flame
  const glowRadius = (OVERLOAD_FLAME_GLOW_BASE_RADIUS + OVERLOAD_FLAME_GLOW_THRUST_RADIUS * thrust) * size;
  const glow = ctx.createRadialGradient(x, y + 4, 0, x, y + 4, glowRadius);
  glow.addColorStop(0, withAlpha(OVERLOAD_GLOW_COLOR, OVERLOAD_FLAME_GLOW_ALPHA * ramp));
  glow.addColorStop(1, withAlpha(OVERLOAD_GLOW_COLOR, 0));
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y + 4, glowRadius, 0, Math.PI * 2);
  ctx.fill();

  // Violently flickering flame
  const flicker =
    0.8 +
    0.2 * Math.sin(phase * OVERLOAD_FLAME_FLICKER_RATE) +
    0.1 * Math.sin(phase * OVERLOAD_FLAME_FAST_FLICKER_RATE);
  const length = (OVERLOAD_FLAME_BASE_LENGTH + OVERLOAD_FLAME_THRUST_LENGTH * thrust) * flicker * size;
  const halfWidth = flameHalfWidth * (1 + OVERLOAD_FLAME_THRUST_WIDTH_GROWTH * thrust);
  const body = ctx.createLinearGradient(x, y, x, y + length);
  body.addColorStop(0, withAlpha(OVERLOAD_FLAME_CORE_COLOR, 0.95));
  body.addColorStop(0.4, withAlpha(OVERLOAD_FLAME_MIDDLE_COLOR, 0.8));
  body.addColorStop(1, withAlpha(OVERLOAD_FLAME_TIP_COLOR, 0));
  ctx.fillStyle = body;
  teardropPath(ctx, x, y, halfWidth, length);
  ctx.fill();

  // Sparks flying backwards and to the sides, fading out
  const trail = OVERLOAD_SPARK_BASE_TRAIL + OVERLOAD_SPARK_THRUST_TRAIL * thrust;
  for (let k = 0; k < OVERLOAD_SPARK_COUNT; k++) {
    const t = (((phase * 1.8 + k / OVERLOAD_SPARK_COUNT) % 1) + 1) % 1;
    const side = (hash(k * 12.9) - 0.5) * 2;
    const sx = x + side * OVERLOAD_SPARK_SIDEWAYS_DISTANCE * t;
    const sy = y + length * 0.4 + t * trail;

    ctx.fillStyle = withAlpha(OVERLOAD_SPARK_COLOR, (1 - t) * 0.85 * ramp);
    ctx.beginPath();
    ctx.arc(sx, sy, 0.6 + 1.6 * (1 - t), 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/** The hull itself glowing from the heat of the engines. */
function drawEngineOverloadHeat(ctx: CanvasRenderingContext2D, spaceship: Spaceship, effect: SpaceshipEffect): void {
  const fade = getOverloadRamp(effect, OVERLOAD_RAMP_IN_TIME);
  const pulse = 0.5 + 0.5 * Math.sin(effect.age * OVERLOAD_HEAT_PULSE_RATE);
  const { hull } = spaceship.shape;
  const radius = boundingRadius(hull);

  ctx.save();
  ctx.translate(spaceship.x, spaceship.y);
  ctx.globalCompositeOperation = 'lighter';

  // Heat gathering at the back of the ship
  const glowY = radius * OVERLOAD_HEAT_GLOW_Y_OFFSET;
  const glowRadius = radius * OVERLOAD_HEAT_GLOW_RADIUS;
  const glow = ctx.createRadialGradient(0, glowY, 0, 0, glowY, glowRadius);
  glow.addColorStop(
    0,
    withAlpha(OVERLOAD_GLOW_COLOR, (OVERLOAD_HEAT_GLOW_BASE_ALPHA + OVERLOAD_HEAT_GLOW_PULSE_ALPHA * pulse) * fade)
  );
  glow.addColorStop(1, withAlpha(OVERLOAD_GLOW_COLOR, 0));
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, glowY, glowRadius, 0, Math.PI * 2);
  ctx.fill();

  // The hull outline pulsing red
  ctx.scale(OVERLOAD_HEAT_OUTLINE_SCALE, OVERLOAD_HEAT_OUTLINE_SCALE);
  ctx.beginPath();
  polygonPath(ctx, hull);
  ctx.closePath();
  ctx.lineJoin = 'round';
  ctx.lineWidth = OVERLOAD_HEAT_OUTLINE_WIDTH;
  ctx.strokeStyle = withAlpha(
    OVERLOAD_OUTLINE_COLOR,
    (OVERLOAD_HEAT_OUTLINE_BASE_ALPHA + OVERLOAD_HEAT_OUTLINE_PULSE_ALPHA * pulse) * fade
  );
  ctx.stroke();

  ctx.restore();
}

const SCAVENGE_COLOR = '#7dffbe';
const SCAVENGE_RAMP_TIME = 0.25;
const SCAVENGE_PULSE_RATE = 6;
const SCAVENGE_GLOW_RADIUS = 1.6; // in hull radii
const SCAVENGE_GLOW_BASE_ALPHA = 0.08;
const SCAVENGE_GLOW_PULSE_ALPHA = 0.1;
const SCAVENGE_OUTLINE_SCALE = 1.06;
const SCAVENGE_OUTLINE_WIDTH = 1.5;
const SCAVENGE_OUTLINE_BASE_ALPHA = 0.35;
const SCAVENGE_OUTLINE_PULSE_ALPHA = 0.35;

/** A soft pulsing glow around the ship while it is scavenging. */
function drawScavengeGlow(ctx: CanvasRenderingContext2D, spaceship: Spaceship, effect: SpaceshipEffect): void {
  const fade = clamp01(effect.age / SCAVENGE_RAMP_TIME) * clamp01((effect.duration - effect.age) / SCAVENGE_RAMP_TIME);
  const pulse = 0.5 + 0.5 * Math.sin(effect.age * SCAVENGE_PULSE_RATE);
  const { hull } = spaceship.shape;
  const glowRadius = boundingRadius(hull) * SCAVENGE_GLOW_RADIUS;

  ctx.save();
  ctx.translate(spaceship.x, spaceship.y);
  ctx.globalCompositeOperation = 'lighter';

  const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, glowRadius);
  glow.addColorStop(0, withAlpha(SCAVENGE_COLOR, 0));
  glow.addColorStop(
    0.6,
    withAlpha(SCAVENGE_COLOR, (SCAVENGE_GLOW_BASE_ALPHA + SCAVENGE_GLOW_PULSE_ALPHA * pulse) * fade)
  );
  glow.addColorStop(1, withAlpha(SCAVENGE_COLOR, 0));
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, glowRadius, 0, Math.PI * 2);
  ctx.fill();

  ctx.scale(SCAVENGE_OUTLINE_SCALE, SCAVENGE_OUTLINE_SCALE);
  ctx.beginPath();
  polygonPath(ctx, hull);
  ctx.closePath();
  ctx.lineJoin = 'round';
  ctx.lineWidth = SCAVENGE_OUTLINE_WIDTH;
  ctx.strokeStyle = withAlpha(
    SCAVENGE_COLOR,
    (SCAVENGE_OUTLINE_BASE_ALPHA + SCAVENGE_OUTLINE_PULSE_ALPHA * pulse) * fade
  );
  ctx.stroke();

  ctx.restore();
}
