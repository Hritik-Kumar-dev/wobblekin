const split = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

export function mix(a: string, b: string, t: number): string {
  const [x, y] = [split(a), split(b)];
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('');
}

/** Perceived lightness, 0 to 1. */
export function light(hex: string): number {
  const [r, g, b] = split(hex);
  return (r * 0.299 + g * 0.587 + b * 0.114) / 255;
}

/** Same hue, deeper: used for outlines that belong to their fill. */
export function deepen(hex: string, t = 0.42): string {
  return mix(hex, light(hex) > 0.9 ? '#5c6a9a' : '#3a1748', t);
}
