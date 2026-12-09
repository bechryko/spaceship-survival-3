import { getAsteroidPolygon } from 'spaceship-survival-3/Game/asteroids';
import type { GameState } from 'spaceship-survival-3/Game/core';
import type { Polygon } from 'spaceship-survival-3/Game/models';
import { AbilityClass, abilityGlobalConstants } from 'spaceship-survival-3/Game/spaceships';
import { chance, clamp, clamp01, easeOutCubic, polygonsCollide } from 'spaceship-survival-3/Game/utils';
import type { PlasmaJet } from './plasma-jet-entity';

export function tickPlasmaJet(plasmaJet: PlasmaJet, state: GameState, deltaTime: number): void {
  if (!plasmaJet.owner.alive) {
    plasmaJet.active = false;
    return;
  }

  const plasmaJetStats = abilityGlobalConstants[AbilityClass.SCIENTIST].e;

  if (plasmaJet.isActivated) {
    plasmaJet.usedTime = Math.min(plasmaJetStats.maxDuration, plasmaJet.usedTime + deltaTime);
    if (plasmaJet.usedTime >= plasmaJetStats.maxDuration) {
      plasmaJet.isActivated = false;
    }
  }

  const ramp = plasmaJet.isActivated ? deltaTime / plasmaJetStats.rampIn : -deltaTime / plasmaJetStats.rampOut;
  plasmaJet.intensity = clamp01(plasmaJet.intensity + ramp);

  if (plasmaJet.intensity > 0) {
    const spaceship = plasmaJet.owner;

    plasmaJet.affected.length = 0;

    const range = plasmaJetStats.range * easeOutCubic(plasmaJet.intensity);
    if (range < 1) {
      return;
    }

    const nozzleY = spaceship.y - plasmaJetStats.noseOffset;
    const jet = getJetShape(plasmaJet, range);

    for (const asteroid of state.asteroids) {
      if (!asteroid.active) {
        continue;
      }

      // Quick rejection before the exact test: the outline stays within about 1.05 radii of the centre
      const bound = asteroid.r * 1.05;
      const farEdgeDistance = clamp(nozzleY - (asteroid.y - bound), 0, range);
      if (
        asteroid.y - bound > nozzleY ||
        asteroid.y + bound < nozzleY - range ||
        Math.abs(asteroid.x - spaceship.x) >
          plasmaJetStats.nozzleHalfWidth + farEdgeDistance * Math.tan(plasmaJetStats.halfAngle) + bound
      ) {
        continue;
      }

      if (!polygonsCollide(getAsteroidPolygon(asteroid), jet)) {
        continue;
      }

      // Backward push
      const along = clamp01((nozzleY - asteroid.y) / range);
      const strength = plasmaJet.intensity * (1 - plasmaJetStats.falloff * along);
      const inertia = clamp(
        asteroid.r / plasmaJetStats.referenceRadius,
        plasmaJetStats.minInertia,
        plasmaJetStats.maxInertia
      );
      asteroid.velocity -= ((plasmaJetStats.backAcceleration * strength) / inertia) * deltaTime;

      // Sideways push
      const dx = asteroid.x - spaceship.x;
      const side = dx === 0 ? (chance() ? 1 : -1) : Math.sign(dx);
      const push = ((plasmaJetStats.sideAcceleration * strength) / inertia) * deltaTime;
      asteroid.velocityHorizontal += side * push;

      plasmaJet.affected.push(asteroid);
    }
  } else if (!plasmaJet.isActivated) {
    plasmaJet.active = false;
  }
}

/** The jet as a four-sided shape in game coordinates, narrow at the nozzle and widening forward. */
function getJetShape(plasmaJet: PlasmaJet, range: number): Polygon {
  const plasmaJetStats = abilityGlobalConstants[AbilityClass.SCIENTIST].e;

  const spaceship = plasmaJet.owner;
  const nozzleY = spaceship.y - plasmaJetStats.noseOffset;
  const endHalfWidth = plasmaJetStats.nozzleHalfWidth + range * Math.tan(plasmaJetStats.halfAngle);

  return [
    [spaceship.x - plasmaJetStats.nozzleHalfWidth, nozzleY],
    [spaceship.x + plasmaJetStats.nozzleHalfWidth, nozzleY],
    [spaceship.x + endHalfWidth, nozzleY - range],
    [spaceship.x - endHalfWidth, nozzleY - range]
  ];
}
