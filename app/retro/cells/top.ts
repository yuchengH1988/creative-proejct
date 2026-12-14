import type { CellDraw } from "../palette";
import { MOTION, smooth, wrap } from "../layout";
import { fillArch, fillVesica } from "../shapes";

/**
 * Infinite dolly-in. Every arch is the same shape at a different depth and
 * grows at the same rate around one vanishing point inside the doorway.
 * The crown, width, and the height where the arc meets the legs all scale.
 * The legs then drop straight to the cell's bottom edge, so the floor never
 * rises with the arch. The nearest arch leaves through the cell clip; the
 * next tiny arch is born at the point. Near to far repeats brick, cream,
 * olive, mustard, coffee.
 */
export const drawArches: CellDraw = (p, x, y, w, h, colors, time) => {
  const bands = [colors.brick, colors.cream, colors.olive, colors.mustard, colors.coffee];
  const ratio = 1.38;
  const minScale = 0.02;
  const maxScale = 8;
  const vx = x + 88;
  const vy = y + 168;
  const halfUnit = 92;
  const topOffset = -128;
  const baseline = y + h;
  const progress = Math.max(0, time) * MOTION.arches.speed;
  const scaleOf = (depth: number) => Math.pow(ratio, depth + progress) * 1.32;
  const depthAt = (scale: number) => Math.log(scale / 1.32) / Math.log(ratio) - progress;
  const nearest = Math.ceil(depthAt(maxScale));
  const farthest = Math.floor(depthAt(minScale));

  p.noStroke();
  p.fill(colors.orange);
  p.rect(x, y, w, h);
  for (let depth = nearest; depth >= farthest; depth -= 1) {
    const scale = scaleOf(depth);
    if (scale < minScale || scale > maxScale) continue;
    const band = bands[(((1 - depth) % bands.length) + bands.length) % bands.length];
    if (!band) continue;
    const half = halfUnit * scale;
    const crown = vy + topOffset * scale;
    p.fill(band);
    fillArch(p, vx, baseline, half, crown);
  }
  void w;
};

/**
 * Each petal turns clockwise 90° around its own center, holds, then turns again.
 * Centers stay put. At every stop the tips land back on the lattice, and a full
 * turn returns the still. Time 0 is that still.
 */
export const drawPetals: CellDraw = (p, x, y, w, h, colors, time) => {
  p.fill(colors.cream);
  p.rect(x, y, w, h);
  const step = 52;
  const originX = x + 22;
  const originY = y + 26;
  const known = [
    [colors.olive, colors.brick, colors.coffee, colors.mustard],
    [colors.brick, colors.olive, colors.brick, colors.mustard],
    [colors.coffee, colors.olive, colors.coffee, colors.brick],
    [colors.orange, colors.mustard, colors.olive, colors.brick],
    [colors.olive, colors.brick, colors.coffee, colors.olive],
  ];
  const rim = [colors.mustard, colors.brick, colors.olive, colors.coffee];
  const colorAt = (col: number, row: number) =>
    known[row]?.[col] ?? rim[((col + row * 3) % rim.length + rim.length) % rim.length];
  const half = step / 2;
  const { turn, hold } = MOTION.petals;
  const beat = turn + hold;
  const elapsed = Math.max(0, time);
  const quarter = Math.floor(elapsed / beat) % 4;
  const local = elapsed - Math.floor(elapsed / beat) * beat;
  const turned = local < turn ? smooth(local / turn) : 1;
  const angle = (quarter + turned) * (Math.PI / 2);
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  p.noStroke();
  for (let row = -1; row <= 5; row += 1) {
    for (let col = -1; col <= 4; col += 1) {
      const cx = originX + col * step;
      const cy = originY + row * step;
      const downRight = (col + row) % 2 === 0;
      const x1 = cx - half;
      const x2 = cx + half;
      const y1 = downRight ? cy - half : cy + half;
      const y2 = downRight ? cy + half : cy - half;
      const spin = (px: number, py: number) => {
        const dx = px - cx;
        const dy = py - cy;
        return [cx + dx * cos - dy * sin, cy + dx * sin + dy * cos] as const;
      };
      const [rx1, ry1] = spin(x1, y1);
      const [rx2, ry2] = spin(x2, y2);
      p.fill(colorAt(col, row));
      fillVesica(p, rx1, ry1, rx2, ry2, 13.5);
    }
  }
  void w;
  void h;
};

export const drawWaves: CellDraw = (p, x, y, w, h, colors, time) => {
  // Olive-band centers sampled down the original cell, every 10px from the top.
  const oliveCenters = [
    412, 412.5, 415, 420, 426.5, 436.5, 448, 459, 467.5, 472, 475, 475.5, 474, 470.5, 465.5, 458, 449.5,
    441.5, 436, 432, 431, 431.5, 434.5, 439, 447.5, 457.5, 466.5, 473,
  ];
  const oliveAt = (py: number) => {
    const t = Math.min(Math.max(py, 0), 270) / 10;
    const index = Math.min(Math.floor(t), oliveCenters.length - 2);
    const mix = t - index;
    return oliveCenters[index]! * (1 - mix) + oliveCenters[index + 1]! * mix;
  };
  // The sampled curve is extended below the cell and eased back to the top value,
  // so an upward scroll can repeat without a seam. Offset 0 still matches the still.
  const fade = 64;
  const period = h + fade;
  const oliveLoop = (py: number) => {
    const t = wrap(py, period);
    if (t <= h) return oliveAt(Math.min(t, 270));
    const u = smooth((t - h) / fade);
    return oliveAt(Math.min(h, 270)) * (1 - u) + oliveAt(0) * u;
  };
  const offset = time * MOTION.waves.speed;
  const bands = [colors.brick, colors.orange, colors.olive, colors.cream, colors.orange, colors.coffee, colors.mustard];
  const bandWidth = 30;
  p.noStroke();
  for (let index = 0; index < bands.length; index += 1) {
    p.fill(bands[index]);
    p.beginShape();
    for (let py = 0; py <= h; py += 2) {
      let left = oliveLoop(py + offset) + (index - 2) * bandWidth - bandWidth / 2;
      // The brick stripe is the leftmost band. When the wave bends inward,
      // its edge enters the cell and the ground shows beside it. Keep that
      // edge on the cell boundary. Offset 0 already sits left of the cell.
      if (index === 0) left = Math.min(left, x);
      p.vertex(left, y + py);
    }
    for (let py = h; py >= 0; py -= 2) {
      const right = oliveLoop(py + offset) + (index - 1) * bandWidth - bandWidth / 2;
      p.vertex(right, y + py);
    }
    p.endShape(p.CLOSE);
  }
  void w;
};
