import type { HSLColor } from '../models';

/** '#rrggbb' to 'rgba(r, g, b, alpha)' */
export function withAlpha(hex: string, alpha: number): string {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}

/** A color mixed with black: 0 is the color itself, 1 is black. Takes and gives hex colors. */
export function darken(hex: string, amount = 0.15): string {
  const [r, g, b] = hexToRgb(hex);

  const darkenChannel = (value: number) => Math.round(value * (1 - amount));

  return `#${[r, g, b].map(channel => darkenChannel(channel).toString(16).padStart(2, '0')).join('')}`;
}

/** A color mixed with white: 0 is the color itself, 1 is white. Takes and gives hex colors. */
export function lighten(hex: string, amount = 0.15): string {
  const [r, g, b] = hexToRgb(hex);

  const lightenChannel = (value: number) => Math.round(value + (255 - value) * amount);

  return `#${[r, g, b].map(channel => lightenChannel(channel).toString(16).padStart(2, '0')).join('')}`;
}

/** Two colors mixed: 0 is the first color itself, 1 is the second color. Takes and gives hex colors. */
export function mixColors(from: string, to: string, amount: number): string {
  const [fromR, fromG, fromB] = hexToRgb(from);
  const [toR, toG, toB] = hexToRgb(to);

  const mixChannel = (fromValue: number, toValue: number) => Math.round(fromValue + (toValue - fromValue) * amount);

  const channels = [mixChannel(fromR, toR), mixChannel(fromG, toG), mixChannel(fromB, toB)];

  return `#${channels.map(channel => channel.toString(16).padStart(2, '0')).join('')}`;
}

export function hexToRgb(color: string): [number, number, number] {
  const value = parseInt(color.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

export function hslToHex({ hue, saturation, lightness }: HSLColor<number>): string {
  const normalizedHue = (((hue % 360) + 360) % 360) / 360;
  const normalizedSaturation = Math.max(0, Math.min(100, saturation)) / 100;
  const normalizedLightness = Math.max(0, Math.min(100, lightness)) / 100;

  const chroma = normalizedSaturation * Math.min(normalizedLightness, 1 - normalizedLightness);

  const getColorComponent = (componentOffset: number): string => {
    const huePosition = (componentOffset + normalizedHue * 12) % 12;

    const colorValue = normalizedLightness - chroma * Math.max(-1, Math.min(huePosition - 3, 9 - huePosition, 1));

    return Math.round(255 * colorValue)
      .toString(16)
      .padStart(2, '0');
  };

  const red = getColorComponent(0);
  const green = getColorComponent(8);
  const blue = getColorComponent(4);

  return `#${red}${green}${blue}`;
}
