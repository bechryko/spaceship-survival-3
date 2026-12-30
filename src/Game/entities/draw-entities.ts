import { Entity } from './entity';
import { EntityType } from './entity-type';

import { drawAsteroidScanner } from './asteroid-scanner/draw-asteroid-scanner-entity';
import { drawBioJelly } from './bio-jelly/draw-bio-jelly-entity';
import { drawBomb } from './bomb/draw-bomb-entity';
import { drawCaptureNet } from './capture-net/draw-capture-net-entity';
import { drawCelluloseShield } from './cellulose-shield/draw-cellulose-shield-entity';
import { drawChemicalCloud } from './chemical-cloud/draw-chemical-cloud-entity';
import { drawChristmasGift } from './christmas-gift/draw-christmas-gift-entity';
import { drawLaser } from './laser/draw-laser-entity';
import { drawMinerDrone } from './miner-drone/draw-miner-drone-entity';
import { drawOvercharge } from './overcharge/draw-overcharge-entity';
import { drawParticleBeam } from './particle-beam/draw-particle-beam-entity';
import { drawEjectedWing } from './ejected-wing/draw-ejected-wing-entity';
import { drawPlasmaJet } from './plasma-jet/draw-plasma-jet';
import { drawPlasmaProjectile } from './plasma-projectile/draw-plasma-projectile-entity';
import { drawPlatinumPiece } from './platinum-piece/draw-platinum-piece';
import { drawRocket } from './rocket/draw-rocket-entity';
import { drawScienceProbe } from './science-probe/draw-science-probe-entity';
import { drawShieldTunnel } from './shield-tunnel/draw-shield-tunnel';
import { drawShockwave } from './shockwave/draw-shockwave-entity';

const ENTITY_LAYER_LOOKUP: Record<EntityType, number> = {
  // Layer 0: Projectiles
  [EntityType.ROCKET]: 0,
  [EntityType.LASER]: 0,
  [EntityType.BOMB]: 0,
  [EntityType.SCIENCE_PROBE]: 0,
  [EntityType.PLATINUM_PIECE]: 0,
  [EntityType.MINER_DRONE]: 0,
  [EntityType.PARTICLE_BEAM]: 0,
  [EntityType.PLASMA_PROJECTILE]: 0,
  [EntityType.EJECTED_WING]: 0,

  // Layer 1: Large player-effects
  [EntityType.PLASMA_JET]: 1,
  [EntityType.ASTEROID_SCANNER]: 1,
  [EntityType.CELLULOSE_SHIELD]: 1,
  [EntityType.OVERCHARGE]: 1,

  // Layer 2: Large global effects
  [EntityType.SHOCKWAVE]: 2,
  [EntityType.SHIELD_TUNNEL]: 2,
  [EntityType.BIO_JELLY]: 2,
  [EntityType.CHEMICAL_CLOUD]: 2,
  [EntityType.CAPTURE_NET]: 2,
  [EntityType.CHRISTMAS_GIFT]: 2
};
const LAYER_COUNT = Math.max(...Object.values(ENTITY_LAYER_LOOKUP)) + 1;

export function drawEntities(ctx: CanvasRenderingContext2D, entities: Entity[], time: number): void {
  for (let layer = 0; layer < LAYER_COUNT; layer++) {
    for (const entity of entities) {
      if (!entity.active || ENTITY_LAYER_LOOKUP[entity.type] !== layer) {
        continue;
      }

      switch (entity.type) {
        case EntityType.ROCKET:
          drawRocket(ctx, entity);
          break;
        case EntityType.LASER:
          drawLaser(ctx, entity);
          break;
        case EntityType.BOMB:
          drawBomb(ctx, entity);
          break;
        case EntityType.SCIENCE_PROBE:
          drawScienceProbe(ctx, entity, time);
          break;
        case EntityType.SHOCKWAVE:
          drawShockwave(ctx, entity);
          break;
        case EntityType.PLASMA_JET:
          drawPlasmaJet(ctx, entity, time);
          break;
        case EntityType.SHIELD_TUNNEL:
          drawShieldTunnel(ctx, entity);
          break;
        case EntityType.PLATINUM_PIECE:
          drawPlatinumPiece(ctx, entity);
          break;
        case EntityType.ASTEROID_SCANNER:
          drawAsteroidScanner(ctx, entity, time);
          break;
        case EntityType.MINER_DRONE:
          drawMinerDrone(ctx, entity);
          break;
        case EntityType.PARTICLE_BEAM:
          drawParticleBeam(ctx, entity);
          break;
        case EntityType.CELLULOSE_SHIELD:
          drawCelluloseShield(ctx, entity);
          break;
        case EntityType.BIO_JELLY:
          drawBioJelly(ctx, entity);
          break;
        case EntityType.OVERCHARGE:
          drawOvercharge(ctx, entity);
          break;
        case EntityType.CHEMICAL_CLOUD:
          drawChemicalCloud(ctx, entity);
          break;
        case EntityType.CAPTURE_NET:
          drawCaptureNet(ctx, entity);
          break;
        case EntityType.PLASMA_PROJECTILE:
          drawPlasmaProjectile(ctx, entity);
          break;
        case EntityType.EJECTED_WING:
          drawEjectedWing(ctx, entity);
          break;

        // Christmas event
        case EntityType.CHRISTMAS_GIFT:
          drawChristmasGift(ctx, entity);
          break;
      }
    }
  }
}
