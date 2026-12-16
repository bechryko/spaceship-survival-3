import type { Asteroid } from 'spaceship-survival-3/Game/asteroids';
import type { Spaceship } from 'spaceship-survival-3/Game/spaceships';
import { EntityType } from '../entity-type';

export interface ChemicalCloud {
  type: EntityType.CHEMICAL_CLOUD;
  active: boolean;
  owner: Spaceship;
  colors: readonly string[];
  age: number;
  duration: number;
  unreleased: number;
  puffs: ChemicalPuff[];
  tickAsteroidInside: (asteroid: Asteroid, deltaTime: number) => void;
}

interface ChemicalPuff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  seed: number;
}
