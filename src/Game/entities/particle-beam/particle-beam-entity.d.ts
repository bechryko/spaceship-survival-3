import type { Asteroid } from 'spaceship-survival-3/Game/asteroids';
import { EntityType } from '../entity-type';

export interface ParticleBeam {
  type: EntityType.PARTICLE_BEAM;
  active: boolean;
  /** Where the head of the beam is now. */
  x: number;
  y: number;
  /** Where it was fired from. */
  originX: number;
  originY: number;
  /** The direction it flies in, in radians: 0 is straight up, negative leans left and positive leans right. */
  angle: number;
  /** Seconds since it was fired. */
  age: number;
  /**
   * Once it has stopped, because it left the screen or hit iron: the seconds since then, while its trail catches up
   * with its head and fades. It is null while the beam is flying.
   */
  stoppedFor: number | null;
  /** The asteroids it has already cut. A beam cuts each asteroid once, and never the pieces it made. */
  cut: WeakSet<Asteroid>;
  sparks: BeamSpark[];
}

interface BeamSpark {
  x: number;
  y: number;
  /** Seconds since the cut. */
  age: number;
}
