export interface OverlaySection {
  minWidth: number;
  height: number;
  draw: (x: number, y: number, width: number) => void;
}
