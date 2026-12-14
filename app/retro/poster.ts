import type p5 from "p5";
import { drawCapsules, drawCornerMotif, drawPlant } from "./cells/bottom";
import { drawCenter, drawChecker, drawSunrise } from "./cells/middle";
import { drawArches, drawPetals, drawWaves } from "./cells/top";
import { COL_X, DH, DW, ROW_Y } from "./layout";
import type { CellDraw, Palette } from "./palette";
import { withClip } from "./shapes";

const cells: CellDraw[][] = [
  [drawArches, drawPetals, drawWaves],
  [drawChecker, drawCenter, drawSunrise],
  [drawCornerMotif, drawCapsules, drawPlant],
];

export const buildGrain = (p: p5) => {
  const grain = p.createGraphics(DW, DH);
  grain.pixelDensity(p.pixelDensity());
  grain.clear();
  p.randomSeed(418);
  grain.strokeWeight(1);
  const specks = 9000;
  for (let i = 0; i < specks; i += 1) {
    const gx = p.random(DW);
    const gy = p.random(DH);
    const light = p.random() > 0.55;
    grain.stroke(light ? 255 : 70, light ? 246 : 46, light ? 228 : 22, light ? 16 : 14);
    grain.point(gx, gy);
  }
  return grain;
};

export const drawPoster = (p: p5, colors: Palette, time: number, grain: p5.Graphics | null) => {
  p.background(colors.cream);
  p.noStroke();
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 3; col += 1) {
      const x = COL_X[col] ?? 0;
      const y = ROW_Y[row] ?? 0;
      const w = (COL_X[col + 1] ?? DW) - x;
      const h = (ROW_Y[row + 1] ?? DH) - y;
      withClip(p, x, y, w, h, () => {
        cells[row]?.[col]?.(p, x, y, w, h, colors, time);
      });
    }
  }

  p.stroke(colors.grid);
  p.strokeWeight(2.4);
  p.strokeCap(p.SQUARE);
  for (const x of [COL_X[1], COL_X[2]]) {
    if (x === undefined) continue;
    p.line(x, 0, x, DH);
  }
  for (const y of [ROW_Y[1], ROW_Y[2]]) {
    if (y === undefined) continue;
    p.line(0, y, DW, y);
  }
  p.noStroke();
  if (grain) p.image(grain, 0, 0, DW, DH);
};
