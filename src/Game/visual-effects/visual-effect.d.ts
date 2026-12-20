import type { ArmorBreak } from './armor-break/armor-break-visual-effect';
import type { Explosion } from './explosion/explosion-visual-effect';
import type { RadioSignal } from './radio-signal/radio-signal-visual-effect';
import type { Rebuild } from './rebuild/rebuild-visual-effect';
import type { Shout } from './shout/shout-visual-effect';
import type { Teleport } from './teleport/teleport-visual-effect';

export type VisualEffect = ArmorBreak | Explosion | RadioSignal | Rebuild | Shout | Teleport;
