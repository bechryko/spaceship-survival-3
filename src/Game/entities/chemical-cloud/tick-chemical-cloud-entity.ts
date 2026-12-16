import type { Asteroid } from 'spaceship-survival-3/Game/asteroids';
import type { GameState } from 'spaceship-survival-3/Game/core';
import type { Spaceship } from 'spaceship-survival-3/Game/spaceships';
import { between } from 'spaceship-survival-3/Game/utils';
import { entityGlobalConstants } from '../entity-global-constants';
import { getDistanceToAsteroid } from '../hit-tests';
import type { ChemicalCloud, ChemicalPuff } from './chemical-cloud-entity';
import { getPuffRadius } from './chemical-cloud-utils';

const CHEMICAL_CLOUD_PUFFS_PER_SECOND = 38;
const CHEMICAL_CLOUD_SPREAD = Math.PI / 8;
const CHEMICAL_CLOUD_MIN_SPEED = 190;
const CHEMICAL_CLOUD_MAX_SPEED = 400;
const CHEMICAL_CLOUD_DRAG = 1.4;
const CHEMICAL_CLOUD_MIN_LIFE = 4;
const CHEMICAL_CLOUD_MAX_LIFE = 5.5;
const CHEMICAL_CLOUD_NOZZLE_WIDTH = 7;

export function tickChemicalCloud(cloud: ChemicalCloud, state: GameState, deltaTime: number): void {
  cloud.age += deltaTime;
  const isSpewing = cloud.age < cloud.duration;

  if (isSpewing) {
    cloud.unreleased += CHEMICAL_CLOUD_PUFFS_PER_SECOND * deltaTime;

    while (cloud.unreleased >= 1) {
      cloud.unreleased -= 1;
      cloud.puffs.push(createPuff(cloud.owner));
    }
  }

  const drag = Math.exp(-CHEMICAL_CLOUD_DRAG * deltaTime);
  for (const puff of cloud.puffs) {
    puff.age += deltaTime;
    puff.x += puff.vx * deltaTime;
    puff.y += puff.vy * deltaTime;
    puff.vx *= drag;
    puff.vy *= drag;
  }
  cloud.puffs = cloud.puffs.filter(puff => puff.age < puff.life);

  for (const asteroid of getAsteroidsInCloud(cloud, state.asteroids)) {
    cloud.tickAsteroidInside(asteroid, deltaTime);
  }

  if (!isSpewing && cloud.puffs.length === 0) {
    cloud.active = false;
  }
}

function createPuff(owner: Spaceship): ChemicalPuff {
  const angle = -Math.PI / 2 + between(-CHEMICAL_CLOUD_SPREAD, CHEMICAL_CLOUD_SPREAD, { floor: false });
  const speed = between(CHEMICAL_CLOUD_MIN_SPEED, CHEMICAL_CLOUD_MAX_SPEED, { floor: false });

  return {
    x: owner.x + between(-CHEMICAL_CLOUD_NOZZLE_WIDTH, CHEMICAL_CLOUD_NOZZLE_WIDTH, { floor: false }),
    y: owner.y - entityGlobalConstants.chemicalCloud.spaceshipNoseOffset,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    age: 0,
    life: between(CHEMICAL_CLOUD_MIN_LIFE, CHEMICAL_CLOUD_MAX_LIFE, { floor: false }),
    seed: Math.random() * 1000
  };
}

function getAsteroidsInCloud(cloud: ChemicalCloud, asteroids: readonly Asteroid[]): Asteroid[] {
  return asteroids.filter(
    asteroid =>
      asteroid.active &&
      cloud.puffs.some(puff => getDistanceToAsteroid(asteroid, puff.x, puff.y) <= getPuffRadius(puff))
  );
}
