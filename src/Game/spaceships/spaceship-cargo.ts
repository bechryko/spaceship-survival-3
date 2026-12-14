import type { Spaceship } from './spaceship';
import { spaceshipGlobalConstants } from './spaceship-global-constants';

export function getCargoWeight(spaceship: Spaceship): number {
  return spaceship.cargo.platinum + spaceship.cargo.biomass * spaceshipGlobalConstants.biomassUnitWeight;
}
