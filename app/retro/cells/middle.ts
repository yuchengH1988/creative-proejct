import type { CellDraw } from "../palette";
import { MOTION, wrap } from "../layout";
import { fillArch, fillSemi, withClip } from "../shapes";

export const drawChecker: CellDraw = (p, x, y, w, h, colors, time) => {
  const columns = 5;
  const rows = 7;
  const sw = w / columns;
  const sh = h / rows;
  const colored: (string | null)[][] = [
    [null, colors.coffee, null, colors.olive, null],
    [colors.brick, null, colors.olive, null, colors.brick],
    [null, colors.brick, null, colors.coffee, null],
    [colors.olive, null, colors.mustard, null, colors.olive],
    [null, colors.coffee, null, colors.mustard, null],
    [colors.brick, null, colors.olive, null, colors.coffee],
    [null, colors.mustard, null, colors.brick, null],
  ];
  // Colored cells stay put. Each column pushes its colors up one slot; the top color returns at the bottom.
  const steps = Math.floor(Math.max(0, time) / MOTION.checker.tick);
  p.noStroke();
  p.fill(colors.cream);
  p.rect(x, y, w, h);
  for (let col = 0; col < columns; col += 1) {
    const slots: { row: number; color: string }[] = [];
    for (let row = 0; row < rows; row += 1) {
      const color = colored[row]?.[col];
      if (color) slots.push({ row, color });
    }
    for (let index = 0; index < slots.length; index += 1) {
      const slot = slots[index];
      const source = slots[(index + steps) % slots.length];
      if (!slot || !source) continue;
      p.fill(source.color);
      p.rect(x + col * sw, y + slot.row * sh, sw + 0.5, sh + 0.5);
    }
  }
};

/** Hidden behind the card. A quiet arch keeps any corner sliver in the same palette. */
export const drawCenter: CellDraw = (p, x, y, w, h, colors, time) => {
  void time;
  p.fill(colors.cream);
  p.rect(x, y, w, h);
  const cx = x + w / 2;
  const bottom = y + h;
  p.fill(colors.mustard);
  fillArch(p, cx, bottom, w * 0.42, y + h * 0.18);
  p.fill(colors.olive);
  fillArch(p, cx, bottom, w * 0.28, y + h * 0.34);
  p.fill(colors.brick);
  fillArch(p, cx, bottom, w * 0.14, y + h * 0.5);
};

export const drawSunrise: CellDraw = (p, x, y, w, h, colors, time) => {
  p.noStroke();
  p.fill(colors.cream);
  p.rect(x, y, w, h);
  const diameter = 126;
  const motif: { height: number; color: string | null }[] = [
    { height: 19, color: null },
    { height: 15, color: colors.mustard },
    { height: 10, color: null },
    { height: 16, color: colors.brick },
    { height: 10, color: null },
    { height: 14, color: colors.olive },
    { height: 10, color: null },
    { height: 35, color: colors.coffee },
  ];
  const period = motif.reduce((sum, part) => sum + part.height, 0);
  const origin = diameter - wrap(time * MOTION.sunrise.speed, period);
  withClip(p, x, y + diameter, w, Math.max(0, h - diameter), () => {
    for (const cycle of [-period, 0, period]) {
      let cursor = origin + cycle;
      for (const part of motif) {
        if (part.color) {
          p.fill(part.color);
          p.rect(x, y + cursor, w, part.height);
        }
        cursor += part.height;
      }
    }
  });
  p.fill(colors.orange);
  fillSemi(p, x + 148, y + 126, 98, true);
};
