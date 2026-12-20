import { type Asteroid, getAsteroidPolygon } from 'spaceship-survival-3/Game/asteroids';
import type { GameState } from 'spaceship-survival-3/Game/core';
import { entityGlobalConstants } from '../entity-global-constants';
import type { CaptureNet, HeldAsteroid } from './capture-net-entity';

/** An asteroid whose lowest point is no farther than this below the net is caught. Ones that are already lower were not just spawned, and go on. */
const CAPTURE_NET_CATCH_DEPTH = 50;

export function tickCaptureNet(net: CaptureNet, state: GameState, deltaTime: number): void {
  net.age += deltaTime;

  for (const impact of net.impacts) {
    impact.age += deltaTime;
  }
  net.impacts = net.impacts.filter(impact => impact.age < entityGlobalConstants.captureNet.impactDuration);

  if (net.released) {
    if (net.age >= entityGlobalConstants.captureNet.duration + entityGlobalConstants.captureNet.releaseTime) {
      net.active = false;
    }
    return;
  }

  net.held = net.held.filter(held => held.asteroid.active);

  for (const held of net.held) {
    held.heldFor += deltaTime;
    held.asteroid.x = held.x;
    held.asteroid.y = held.y;
    held.asteroid.velocity = 0;
    held.asteroid.velocityHorizontal = 0;
  }

  if (net.age < entityGlobalConstants.captureNet.duration) {
    catchAsteroids(net, state.asteroids);
  } else {
    releaseAsteroids(net);
  }
}

function catchAsteroids(net: CaptureNet, asteroids: readonly Asteroid[]): void {
  for (const asteroid of asteroids) {
    if (!asteroid.active || isHeld(net, asteroid)) {
      continue;
    }

    const lowest = getLowestPoint(asteroid);
    if (
      lowest < entityGlobalConstants.captureNet.y ||
      lowest > entityGlobalConstants.captureNet.y + CAPTURE_NET_CATCH_DEPTH
    ) {
      continue;
    }

    const held: HeldAsteroid = {
      asteroid,
      x: asteroid.x,
      y: asteroid.y + (entityGlobalConstants.captureNet.y + entityGlobalConstants.captureNet.sag - lowest),
      velocity: asteroid.velocity,
      velocityX: asteroid.velocityHorizontal ?? 0,
      heldFor: 0
    };

    asteroid.y = held.y;
    asteroid.velocity = 0;
    asteroid.velocityHorizontal = 0;
    net.held.push(held);
    net.impacts.push({ x: asteroid.x, y: entityGlobalConstants.captureNet.y, age: 0 });
  }
}

function releaseAsteroids(net: CaptureNet): void {
  for (const held of net.held) {
    held.asteroid.velocity = held.velocity;
    held.asteroid.velocityHorizontal = held.velocityX;
  }

  net.released = true;
}

function isHeld(net: CaptureNet, asteroid: Asteroid): boolean {
  return net.held.some(held => held.asteroid === asteroid);
}

function getLowestPoint(asteroid: Asteroid): number {
  return Math.max(...getAsteroidPolygon(asteroid).map(([, y]) => y));
}
