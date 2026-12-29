/**
 * The colours of the day. 0 is morning, 1 is night.
 * Shared by the 3D scene and the plain fallback, so both always match.
 */
type RGB = [number, number, number];

const hex = (h: string): RGB => {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

const key = (
  at: number,
  c: { top: string; low: string; sun: string; lit: string; deep: string; cloud: string; shade: string },
  /** Sun position in degrees: azimuth (0 is straight ahead, right is positive) and elevation. */
  sun: [azimuth: number, elevation: number],
  night: number,
) => ({
  at,
  top: hex(c.top), low: hex(c.low), sun: hex(c.sun), lit: hex(c.lit),
  deep: hex(c.deep), cloud: hex(c.cloud), shade: hex(c.shade),
  azimuth: sun[0], elevation: sun[1], night,
});

const KEYS = [
  key(0, { top: "#5fadee", low: "#fdeed6", sun: "#fff0cc", lit: "#a9d84c", deep: "#3c8a45", cloud: "#fffdf8", shade: "#c3d8ee" }, [-48, 24], 0),
  key(0.25, { top: "#3f95ec", low: "#d6eeff", sun: "#fffbe8", lit: "#9bdc3c", deep: "#2f8638", cloud: "#ffffff", shade: "#b4cfec" }, [-25, 58], 0),
  key(0.5, { top: "#5a9fe0", low: "#ffe6b8", sun: "#ffe2a0", lit: "#bcd442", deep: "#3f7f38", cloud: "#fff8ea", shade: "#d3c8cf" }, [6, 34], 0),
  key(0.75, { top: "#4c4690", low: "#ffa572", sun: "#ffc27a", lit: "#c79a4c", deep: "#33493f", cloud: "#ffb48c", shade: "#7d5a94" }, [17, 6], 0.12),
  key(1, { top: "#0a1238", low: "#33427e", sun: "#8f9fe0", lit: "#4a7f8c", deep: "#0f2a3c", cloud: "#4a588f", shade: "#202c5c" }, [24, -14], 1),
];

export type Daylight = Omit<(typeof KEYS)[number], "at">;

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

export function daylight(time: number): Daylight {
  const t = Math.min(1, Math.max(0, time));
  const i = Math.max(0, KEYS.findLastIndex((k, n) => k.at <= t && n < KEYS.length - 1));
  const a = KEYS[i], b = KEYS[i + 1];
  const k = (t - a.at) / (b.at - a.at);
  const mix = (x: RGB, y: RGB): RGB => [lerp(x[0], y[0], k), lerp(x[1], y[1], k), lerp(x[2], y[2], k)];
  return {
    top: mix(a.top, b.top), low: mix(a.low, b.low), sun: mix(a.sun, b.sun), lit: mix(a.lit, b.lit),
    deep: mix(a.deep, b.deep), cloud: mix(a.cloud, b.cloud), shade: mix(a.shade, b.shade),
    azimuth: lerp(a.azimuth, b.azimuth, k), elevation: lerp(a.elevation, b.elevation, k),
    night: lerp(a.night, b.night, k),
  };
}

export const css = (c: RGB) => `rgb(${c.map((v) => Math.round(v * 255)).join(" ")})`;
