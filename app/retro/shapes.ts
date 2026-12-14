import type p5 from "p5";

type Point = [number, number];

export const withClip = (
  p: p5,
  x: number,
  y: number,
  w: number,
  h: number,
  draw: () => void,
) => {
  const ctx = p.drawingContext as CanvasRenderingContext2D;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  draw();
  // save/restore removes the clip, and it also rewinds the canvas paint
  // styles. p5 keeps its own copy of those colors, so a later fill of the
  // same color never reaches the canvas and the shape comes out white.
  const fillStyle = ctx.fillStyle;
  const strokeStyle = ctx.strokeStyle;
  ctx.restore();
  ctx.fillStyle = fillStyle;
  ctx.strokeStyle = strokeStyle;
};

/** Rounded arch: straight legs and a semicircular crown, flat on `bottom`. */
export const fillArch = (p: p5, cx: number, bottom: number, half: number, top: number) => {
  const spring = top + half;
  p.beginShape();
  p.vertex(cx - half, bottom);
  p.vertex(cx - half, spring);
  const steps = 28;
  for (let i = 0; i <= steps; i += 1) {
    const ang = Math.PI * (1 - i / steps);
    p.vertex(cx + Math.cos(ang) * half, spring - Math.sin(ang) * half);
  }
  p.vertex(cx + half, bottom);
  p.endShape(p.CLOSE);
};

/** Semicircle. `up` crowns above the diameter; otherwise the bowl hangs below it. */
export const fillSemi = (p: p5, cx: number, cy: number, radius: number, up: boolean) => {
  p.beginShape();
  const steps = 32;
  for (let i = 0; i <= steps; i += 1) {
    const ang = up ? Math.PI * (1 - i / steps) : Math.PI * (i / steps);
    const y = up ? cy - Math.sin(ang) * radius : cy + Math.sin(ang) * radius;
    p.vertex(cx + Math.cos(ang) * radius, y);
  }
  p.endShape(p.CLOSE);
};

/** Pointed leaf, widest at the middle. Both ends meet on the same axis. */
export const fillLeaf = (
  p: p5,
  rootX: number,
  rootY: number,
  tipX: number,
  tipY: number,
  width: number,
) => {
  const dx = tipX - rootX;
  const dy = tipY - rootY;
  const len = Math.hypot(dx, dy);
  if (len < 1 || width <= 0) return;
  const px = -dy / len;
  const py = dx / len;
  const steps = 22;
  p.beginShape();
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const bulge = Math.sin(Math.PI * t);
    p.vertex(rootX + dx * t + px * bulge * width * 0.5, rootY + dy * t + py * bulge * width * 0.5);
  }
  for (let i = steps - 1; i >= 1; i -= 1) {
    const t = i / steps;
    const bulge = Math.sin(Math.PI * t);
    p.vertex(rootX + dx * t - px * bulge * width * 0.5, rootY + dy * t - py * bulge * width * 0.5);
  }
  p.endShape(p.CLOSE);
};

/**
 * Petal bounded by two circular arcs. `(x1, y1)` and `(x2, y2)` are the tips
 * and are written as the first and last vertices, so neighboring petals can share them.
 */
export const fillVesica = (p: p5, x1: number, y1: number, x2: number, y2: number, halfWidth: number) => {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const dist = Math.hypot(dx, dy);
  const halfLength = dist / 2;
  if (halfWidth <= 0 || halfLength <= halfWidth) return;
  const offset = (halfLength * halfLength - halfWidth * halfWidth) / (2 * halfWidth);
  const radius = halfWidth + offset;
  const midX = (x1 + x2) / 2;
  const midY = (y1 + y2) / 2;
  const perpX = -dy / dist;
  const perpY = dx / dist;
  const centers = [
    { x: midX + perpX * offset, y: midY + perpY * offset, bulgeX: midX - perpX * halfWidth, bulgeY: midY - perpY * halfWidth },
    { x: midX - perpX * offset, y: midY - perpY * offset, bulgeX: midX + perpX * halfWidth, bulgeY: midY + perpY * halfWidth },
  ];

  const arc = (cx: number, cy: number, throughX: number, throughY: number) => {
    const start = Math.atan2(y1 - cy, x1 - cx);
    const end = Math.atan2(y2 - cy, x2 - cx);
    const mid = Math.atan2(throughY - cy, throughX - cx);
    const angleMod = (angle: number) => {
      const turn = angle % (Math.PI * 2);
      return turn < 0 ? turn + Math.PI * 2 : turn;
    };
    const ccw = angleMod(mid - start) <= angleMod(end - start);
    const span = ccw ? angleMod(end - start) : angleMod(end - start) - Math.PI * 2;
    const steps = 12;
    const points: Point[] = [];
    for (let i = 0; i <= steps; i += 1) {
      const angle = start + span * (i / steps);
      points.push([cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius]);
    }
    points[0] = [x1, y1];
    points[points.length - 1] = [x2, y2];
    return points;
  };

  const forward = arc(centers[1].x, centers[1].y, centers[1].bulgeX, centers[1].bulgeY);
  const back = arc(centers[0].x, centers[0].y, centers[0].bulgeX, centers[0].bulgeY);
  p.beginShape();
  for (const point of forward) p.vertex(point[0], point[1]);
  for (let i = back.length - 2; i >= 1; i -= 1) p.vertex(back[i]![0], back[i]![1]);
  p.endShape(p.CLOSE);
};
