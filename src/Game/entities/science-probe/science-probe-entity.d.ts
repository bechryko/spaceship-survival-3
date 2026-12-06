import type { Asteroid } from 'spaceship-survival-3/Game/asteroids';
import type { Point } from 'spaceship-survival-3/Game/models';
import type { Spaceship } from 'spaceship-survival-3/Game/spaceships';
import { EntityType } from '../entity-type';

export interface ScienceProbe {
  type: EntityType.SCIENCE_PROBE;
  active: boolean;
  owner: Spaceship;
  phase: ScienceProbeMode;
  x: number;
  y: number;
  currentSpeed: number;
  targetSpeed: number;
  flySpeed: number;
  transferSpeed: number;
  direction: Point;
  flightTime: number;
  target?: Asteroid;
  attach: Point;
  analysisTime: number;
  analysisProgress: number;
  analysisFreezeTime: number;
  lostTime: number;
}

type ScienceProbeMode = 'flying' | 'transfer' | 'analyzing' | 'lost';
