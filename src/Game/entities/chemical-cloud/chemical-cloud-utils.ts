import { easeOut } from 'spaceship-survival-3/Game/utils';
import { entityGlobalConstants } from '../entity-global-constants';
import type { ChemicalPuff } from './chemical-cloud-entity';

export function getPuffRadius(puff: ChemicalPuff): number {
  return (
    entityGlobalConstants.chemicalCloud.puffStartRadius +
    (entityGlobalConstants.chemicalCloud.puffEndRadius - entityGlobalConstants.chemicalCloud.puffStartRadius) *
      easeOut(Math.min(1, puff.age / puff.life))
  );
}
