import type { AsteroidScanner } from './asteroid-scanner/asteroid-scanner-entity';
import type { BioJelly } from './bio-jelly/bio-jelly-entity';
import type { Bomb } from './bomb/bomb-entity';
import type { CaptureNet } from './capture-net/capture-net-entity';
import type { CelluloseShield } from './cellulose-shield/cellulose-shield-entity';
import type { ChemicalCloud } from './chemical-cloud/chemical-cloud-entity';
import type { ChristmasGift } from './christmas-gift/christmas-gift-entity';
import type { Laser } from './laser/laser-entity';
import type { MinerDrone } from './miner-drone/miner-drone-entity';
import type { Overcharge } from './overcharge/overcharge-entity';
import type { ParticleBeam } from './particle-beam/particle-beam-entity';
import type { EjectedWing } from './ejected-wing/ejected-wing-entity';
import type { PlasmaJet } from './plasma-jet/plasma-jet-entity';
import type { PlasmaProjectile } from './plasma-projectile/plasma-projectile-entity';
import type { PlatinumPiece } from './platinum-piece/platinum-piece-entity';
import type { Rocket } from './rocket/rocket-entity';
import type { ScienceProbe } from './science-probe/science-probe-entity';
import type { ShieldTunnel } from './shield-tunnel/shield-tunnel-entity';
import type { Shockwave } from './shockwave/shockwave-entity';

export type Entity =
  | Rocket
  | Laser
  | Bomb
  | ScienceProbe
  | Shockwave
  | PlasmaJet
  | ShieldTunnel
  | PlatinumPiece
  | AsteroidScanner
  | MinerDrone
  | ParticleBeam
  | CelluloseShield
  | BioJelly
  | Overcharge
  | ChemicalCloud
  | CaptureNet
  | PlasmaProjectile
  | EjectedWing

  // Christmas event
  | ChristmasGift;
