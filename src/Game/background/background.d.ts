export interface Star {
  x: number;
  y: number;
  size: number;
  brightness: number;
  speed: number; // flicker rate in radians per second
  phaseChange: number;
  startingPhase: number;
  tint: string;
}
