export const DW = 564;
export const DH = 846;
export const COL_X = [0, 182, 380, DW];
export const ROW_Y = [0, 277, 532, DH];

/** Seconds, pixels per second, and unitless amplitudes for the eight cells. */
export const MOTION = {
  arches: { speed: 0.42 },
  petals: { turn: 1.25, hold: 1 },
  waves: { speed: 32 },
  checker: { tick: 1.3 },
  sunrise: { speed: 24 },
  ball: { omega: 0.32 },
  capsules: { omega: 2.1, amplitude: 0.12, stagger: 0.14 },
  plant: { grow: 4.2, hold: 2 },
};

export const smooth = (t: number) => {
  const u = Math.min(1, Math.max(0, t));
  return u * u * (3 - 2 * u);
};

export const wrap = (value: number, period: number) => {
  const m = value % period;
  return m < 0 ? m + period : m;
};
