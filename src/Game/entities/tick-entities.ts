import type { GameState } from '../core';
import { EntityType } from './entity-type';

import { tickAsteroidScanner } from './asteroid-scanner/tick-asteroid-scanner-entity';
import { tickBioJelly } from './bio-jelly/tick-bio-jelly-entity';
import { tickBomb } from './bomb/tick-bomb-entity';
import { tickCaptureNet } from './capture-net/tick-capture-net-entity';
import { tickCelluloseShield } from './cellulose-shield/tick-cellulose-shield-entity';
import { tickChemicalCloud } from './chemical-cloud/tick-chemical-cloud-entity';
import { tickChristmasGift } from './christmas-gift/tick-christmas-gift-entity';
import { tickLaser } from './laser/tick-laser-entity';
import { tickMinerDrone } from './miner-drone/tick-miner-drone-entity';
import { tickOvercharge } from './overcharge/tick-overcharge-entity';
import { tickParticleBeam } from './particle-beam/tick-particle-beam-entity';
import { tickEjectedWing } from './ejected-wing/tick-ejected-wing-entity';
import { tickPlasmaJet } from './plasma-jet/tick-plasma-jet';
import { tickPlasmaProjectile } from './plasma-projectile/tick-plasma-projectile-entity';
import { tickPlatinumPiece } from './platinum-piece/tick-platinum-piece';
import { tickRocket } from './rocket/tick-rocket-entity';
import { tickScienceProbe } from './science-probe/tick-science-probe-entity';
import { tickShieldTunnel } from './shield-tunnel/tick-shield-tunnel';
import { tickShockwave } from './shockwave/tick-shockwave-entity';

export function tickEntities(state: GameState, deltaTime: number): void {
  for (const entity of state.entities) {
    if (!entity.active) {
      continue;
    }

    switch (entity.type) {
      case EntityType.ROCKET:
        tickRocket(entity, deltaTime, state);
        break;
      case EntityType.LASER:
        tickLaser(entity, deltaTime, state);
        break;
      case EntityType.BOMB:
        tickBomb(entity, state, deltaTime);
        break;
      case EntityType.SCIENCE_PROBE:
        tickScienceProbe(entity, state, deltaTime);
        break;
      case EntityType.SHOCKWAVE:
        tickShockwave(entity, state, deltaTime);
        break;
      case EntityType.PLASMA_JET:
        tickPlasmaJet(entity, state, deltaTime);
        break;
      case EntityType.SHIELD_TUNNEL:
        tickShieldTunnel(entity, state, deltaTime);
        break;
      case EntityType.PLATINUM_PIECE:
        tickPlatinumPiece(entity, state, deltaTime);
        break;
      case EntityType.ASTEROID_SCANNER:
        tickAsteroidScanner(entity, state, deltaTime);
        break;
      case EntityType.MINER_DRONE:
        tickMinerDrone(entity, state, deltaTime);
        break;
      case EntityType.PARTICLE_BEAM:
        tickParticleBeam(entity, state, deltaTime);
        break;
      case EntityType.CELLULOSE_SHIELD:
        tickCelluloseShield(entity, state, deltaTime);
        break;
      case EntityType.BIO_JELLY:
        tickBioJelly(entity, state, deltaTime);
        break;
      case EntityType.OVERCHARGE:
        tickOvercharge(entity, state, deltaTime);
        break;
      case EntityType.CHEMICAL_CLOUD:
        tickChemicalCloud(entity, state, deltaTime);
        break;
      case EntityType.CAPTURE_NET:
        tickCaptureNet(entity, state, deltaTime);
        break;
      case EntityType.PLASMA_PROJECTILE:
        tickPlasmaProjectile(entity, state, deltaTime);
        break;
      case EntityType.EJECTED_WING:
        tickEjectedWing(entity, deltaTime, state);
        break;

      // Christmas event
      case EntityType.CHRISTMAS_GIFT:
        tickChristmasGift(entity, state, deltaTime);
        break;
    }
  }
}
