import type { Explosion } from './explosion/explosion-visual-effect';
import type { RadioSignal } from './radio-signal/radio-signal-visual-effect';
import type { Rebuild } from './rebuild/rebuild-visual-effect';
import type { Shout } from './shout/shout-visual-effect';

export type VisualEffect = Explosion | RadioSignal | Rebuild | Shout;
