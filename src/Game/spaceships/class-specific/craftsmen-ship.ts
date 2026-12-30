import type { GameState } from 'spaceship-survival-3/Game/core';
import { type EjectedWing, EntityType, spawnEntity } from 'spaceship-survival-3/Game/entities';
import { boundingRadius, clamp01, polygonPath, withAlpha } from 'spaceship-survival-3/Game/utils';
import { AbilityClass, abilityGlobalConstants } from '../abilities';
import type { Spaceship } from '../spaceship';
import { CRAFTSMEN_WING_SLOTS, getCraftsmenShape } from '../spaceship-hitbox';

// =====================================================================================
// Wings (and hitbox)
// =====================================================================================

export function setWingCount(spaceship: Spaceship, count: number): void {
  if (!spaceship.data?.wings) {
    return;
  }

  spaceship.data.wings.count = count;
  spaceship.shape = getCraftsmenShape(count);
  spaceship.hitboxBoundingRadius = boundingRadius(spaceship.shape.hitbox);
}

export function ejectWing(spaceship: Spaceship, state: GameState): void {
  if (!spaceship.data?.wings || spaceship.data.wings.count <= 0) {
    return;
  }
  const { wings } = spaceship.data;

  const wing = CRAFTSMEN_WING_SLOTS[CRAFTSMEN_WING_SLOTS.length - wings.count];
  setWingCount(spaceship, wings.count - 1);

  spawnEntity<EjectedWing>(
    {
      type: EntityType.EJECTED_WING,
      x: spaceship.x + wing.center[0],
      y: spaceship.y + wing.center[1],
      polygon: wing.relativePolygon,
      spinDirection: wing.side,
      color: spaceship.color,
      age: 0
    },
    state
  );
}

// =====================================================================================
// Tick
// =====================================================================================

export function creditScavenging(spaceship: Spaceship, amount: number): void {
  if (!spaceship.data?.wings) {
    return;
  }

  const { wings } = spaceship.data;
  const maxWings = CRAFTSMEN_WING_SLOTS.length;
  if (countWingsIncludingReturning(spaceship) >= maxWings) {
    wings.scavengeProgress = 0;
    return;
  }

  wings.scavengeProgress += amount;
  while (wings.scavengeProgress >= 1 && countWingsIncludingReturning(spaceship) < maxWings) {
    wings.scavengeProgress -= 1;
    wings.returning.push(abilityGlobalConstants[AbilityClass.CRAFTSMEN].w.returnDelay);
  }

  if (countWingsIncludingReturning(spaceship) >= maxWings) {
    wings.scavengeProgress = 0;
  }
}

function countWingsIncludingReturning(spaceship: Spaceship): number {
  return spaceship.data!.wings!.count + spaceship.data!.wings!.returning.length;
}

export function tickWings(spaceship: Spaceship, deltaTime: number): void {
  if (!spaceship.data?.wings) {
    return;
  }

  const { returning } = spaceship.data.wings;

  for (let i = 0; i < returning.length; i++) {
    returning[i] -= deltaTime;
  }

  while (returning.length > 0 && returning[0] <= 0) {
    returning.shift();
    setWingCount(spaceship, Math.min(spaceship.data.wings.count + 1, CRAFTSMEN_WING_SLOTS.length));
  }
}

// =====================================================================================
// Destroy
// =====================================================================================

export function onCraftsmenShipDestroyed(spaceship: Spaceship): void {
  if (!spaceship.data?.wings) {
    return;
  }

  setWingCount(spaceship, CRAFTSMEN_WING_SLOTS.length);
  spaceship.data.wings.scavengeProgress = 0;
  spaceship.data.wings.returning = [];
}

// =====================================================================================
// Draw
// =====================================================================================

const RETURNING_WING_FILL_ALPHA = 0.12;
const RETURNING_WING_MIN_OUTLINE_ALPHA = 0.15;
const RETURNING_WING_MAX_OUTLINE_ALPHA = 0.6;
const RETURNING_WING_OUTLINE_WIDTH = 1.5;
const RETURNING_WING_DASH = [4, 3];
const RETURNING_WING_OUTLINE_COLOR = '#ffffff';

export function drawCraftsmenShipReturningWings(ctx: CanvasRenderingContext2D, spaceship: Spaceship): void {
  if (!spaceship.data?.wings) {
    return;
  }

  const { count, returning } = spaceship.data.wings;
  const { returnDelay } = abilityGlobalConstants[AbilityClass.CRAFTSMEN].w;

  returning.forEach((timeLeft, i) => {
    const wing = CRAFTSMEN_WING_SLOTS[CRAFTSMEN_WING_SLOTS.length - count - 1 - i];
    const progress = 1 - clamp01(timeLeft / returnDelay);

    ctx.beginPath();
    polygonPath(ctx, wing.polygon);
    ctx.closePath();
    ctx.fillStyle = withAlpha(spaceship.color, RETURNING_WING_FILL_ALPHA * progress);
    ctx.fill();

    ctx.save();
    ctx.setLineDash(RETURNING_WING_DASH);
    ctx.lineWidth = RETURNING_WING_OUTLINE_WIDTH;
    ctx.strokeStyle = withAlpha(
      RETURNING_WING_OUTLINE_COLOR,
      RETURNING_WING_MIN_OUTLINE_ALPHA +
        (RETURNING_WING_MAX_OUTLINE_ALPHA - RETURNING_WING_MIN_OUTLINE_ALPHA) * progress
    );
    ctx.stroke();
    ctx.restore();
  });
}
