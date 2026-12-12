import { type Asteroid, getAsteroidPolygon } from 'spaceship-survival-3/Game/asteroids';
import type { GameState } from 'spaceship-survival-3/Game/core';
import { GAME_HEIGHT, GAME_WIDTH } from 'spaceship-survival-3/Game/game-size';
import type { Point } from 'spaceship-survival-3/Game/models';
import { getDistanceToPath, getEntryFraction } from 'spaceship-survival-3/Game/utils';
import { entityGlobalConstants } from '../entity-global-constants';
import { cutAsteroid } from './asteroid-cutting';
import type { ParticleBeam } from './particle-beam-entity';

/** How far outside the screen a beam can be before it is gone. */
const PARTICLE_BEAM_OFFSCREEN_MARGIN = 60;
/** The explosion size when a beam destroys an asteroid that has already been cut twice. */
const PARTICLE_BEAM_DESTROY_EXPLOSION_MULTIPLIER = 1.1;

const PARTICLE_BEAM_STOP_FADE_TIME = 0.15; // seconds for the trail to catch up with the head, once it has stopped
const PARTICLE_BEAM_SPARK_DURATION = 0.35;

/**
 * The beam flies along its direction. Every asteroid its path crosses this frame is cut along that path, the nearest
 * first, once. When it has left the screen, or stopped, its trail catches up and fades, and then it is removed.
 */
export function tickParticleBeam(beam: ParticleBeam, state: GameState, deltaTime: number): void {
  beam.age += deltaTime;

  for (const spark of beam.sparks) {
    spark.age += deltaTime;
  }
  beam.sparks = beam.sparks.filter(spark => spark.age < PARTICLE_BEAM_SPARK_DURATION);

  if (beam.stoppedFor !== null) {
    beam.stoppedFor += deltaTime;
    if (beam.stoppedFor >= PARTICLE_BEAM_STOP_FADE_TIME && beam.sparks.length === 0) {
      beam.active = false;
    }
    return;
  }

  const distance = entityGlobalConstants.particleBeam.speed * deltaTime;
  const from: Point = [beam.x, beam.y];
  const to: Point = [beam.x + Math.sin(beam.angle) * distance, beam.y - Math.cos(beam.angle) * distance];

  // The asteroids on its path this frame, in the order it reaches them
  const hits: { asteroid: Asteroid; entry: number }[] = [];
  for (const asteroid of state.asteroids) {
    if (
      !asteroid.active ||
      beam.cut.has(asteroid) ||
      getDistanceToPath(asteroid.x, asteroid.y, from, to) > asteroid.r * 1.05
    ) {
      continue;
    }

    const entry = getEntryFraction(getAsteroidPolygon(asteroid), from, to);
    if (entry !== null) {
      hits.push({ asteroid, entry });
    }
  }
  hits.sort((a, b) => a.entry - b.entry);

  for (const { asteroid, entry } of hits) {
    const hitX = from[0] + (to[0] - from[0]) * entry;
    const hitY = from[1] + (to[1] - from[1]) * entry;

    const result = cutAsteroid(
      asteroid,
      { x: hitX, y: hitY, angle: beam.angle },
      state,
      PARTICLE_BEAM_DESTROY_EXPLOSION_MULTIPLIER
    );
    if (!result) {
      continue;
    }

    beam.cut.add(asteroid);
    for (const piece of result.pieces) {
      beam.cut.add(piece);
    }

    beam.sparks.push({ x: hitX, y: hitY, age: 0 });
  }

  beam.x = to[0];
  beam.y = to[1];

  const margin = PARTICLE_BEAM_OFFSCREEN_MARGIN;
  if (beam.x < -margin || beam.x > GAME_WIDTH + margin || beam.y < -margin || beam.y > GAME_HEIGHT + margin) {
    stopBeam(beam);
  }
}

function stopBeam(beam: ParticleBeam): void {
  beam.stoppedFor = 0;
}
