import { Spaceship } from './spaceship';

type CargoType = 'platinum';

export function addToCargo(spaceship: Spaceship, type: CargoType, weight: number): void {
  if (weight <= 0) {
    return;
  }

  if (!spaceship.cargo) {
    spaceship.cargo = {
      platinum: 0
    };
  }

  spaceship.cargo[type] += weight;
}
