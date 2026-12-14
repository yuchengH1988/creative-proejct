import type { CellDraw } from "../palette";
import { MOTION, smooth, wrap } from "../layout";
import { fillArch, fillLeaf, fillSemi } from "../shapes";

export const drawCornerMotif: CellDraw = (p, x, y, w, h, colors, time) => {
  p.noStroke();
  p.fill(colors.cream);
  p.rect(x, y, w, h);

  p.fill(colors.coffee);
  p.circle(x + 52, y + 24, 126);

  const archCenter = x + 123;
  const archBottom = y + h + 8;
  const rings: { thick: number; color: string }[] = [
    { thick: 8, color: colors.olive },
    { thick: 2.5, color: colors.cream },
    { thick: 8, color: colors.olive },
    { thick: 2.5, color: colors.cream },
    { thick: 8, color: colors.olive },
    { thick: 2.5, color: colors.cream },
    { thick: 8, color: colors.olive },
    { thick: 2.5, color: colors.cream },
    { thick: 22, color: colors.olive },
  ];
  let ringHalf = 60;
  let top = y + 68;
  for (const ring of rings) {
    p.fill(ring.color);
    fillArch(p, archCenter, archBottom, ringHalf, top);
    ringHalf -= ring.thick;
    top += ring.thick;
  }

  const radius = 60;
  const springY = y + 68 + radius;
  const footY = archBottom;
  const leg = footY - springY;
  const arcLen = Math.PI * radius;
  const total = leg * 2 + arcLen;
  const leftX = archCenter - radius;
  const rightX = archCenter + radius;
  const start = footY - (y + 220);
  const phase0 = Math.asin(Math.min(1, Math.max(-1, (start / total) * 2 - 1)));
  const dist = Math.min(total, Math.max(0, ((Math.sin(phase0 + time * MOTION.ball.omega) + 1) / 2) * total));
  const restX = x + 59;
  const pointAt = (along: number) => {
    if (along <= leg) {
      const fromSpring = leg - along;
      const join = Math.min(1, fromSpring / 28);
      return [leftX + (restX - leftX) * join, footY - along] as const;
    }
    if (along <= leg + arcLen) {
      const ang = Math.PI - (along - leg) / radius;
      return [archCenter + Math.cos(ang) * radius, springY - Math.sin(ang) * radius] as const;
    }
    return [rightX, springY + (along - leg - arcLen)] as const;
  };
  const [ballX, ballY] = pointAt(dist);
  p.fill(colors.orange);
  p.circle(ballX, ballY, 96);
  void w;
};

export const drawCapsules: CellDraw = (p, x, y, w, h, colors, time) => {
  p.fill(colors.cream);
  p.rect(x, y, w, h);
  const columns: {
    left: number;
    width: number;
    pills: { top: number; height: number; color: string; left?: number; width?: number }[];
  }[] = [
    {
      left: -20,
      width: 38,
      pills: [{ top: 14, height: 96, color: colors.orange }],
    },
    {
      left: 12,
      width: 38,
      pills: [
        { top: 14, height: 90, color: colors.olive, left: 29, width: 26 },
        { top: 111, height: 70, color: colors.mustard },
        { top: 187, height: 160, color: colors.coffee },
      ],
    },
    {
      left: 58,
      width: 39,
      pills: [
        { top: 14, height: 74, color: colors.brick },
        { top: 93, height: 102, color: colors.olive },
        { top: 203, height: 150, color: colors.brick, left: 64, width: 28 },
      ],
    },
    {
      left: 105,
      width: 39,
      pills: [
        { top: 14, height: 86, color: colors.mustard },
        { top: 109, height: 78, color: colors.brick },
        { top: 195, height: 110, color: colors.olive },
      ],
    },
    {
      left: 151,
      width: 40,
      pills: [
        { top: 14, height: 69, color: colors.coffee },
        { top: 87, height: 120, color: colors.brick },
        { top: 215, height: 140, color: colors.olive },
      ],
    },
  ];
  const pills = columns.flatMap((column) =>
    column.pills.map((pill) => ({
      left: pill.left ?? column.left,
      width: pill.width ?? column.width,
      top: pill.top,
      height: pill.height,
      color: pill.color,
    })),
  );
  const room = pills.map((pill) => {
    const bottom = pill.top + pill.height;
    let extra = pill.width * MOTION.capsules.amplitude;
    for (const other of pills) {
      if (other === pill) continue;
      const overlap = Math.min(bottom, other.top + other.height) - Math.max(pill.top, other.top);
      if (overlap <= 0) continue;
      const gap =
        other.left >= pill.left
          ? other.left - (pill.left + pill.width)
          : pill.left - (other.left + other.width);
      if (gap <= 0) continue;
      extra = Math.min(extra, Math.max(0, gap - 2));
    }
    return extra;
  });
  p.noStroke();
  pills.forEach((pill, index) => {
    const pulse = Math.sin(MOTION.capsules.omega * Math.max(0, time - index * MOTION.capsules.stagger));
    const width = pill.width + (room[index] ?? 0) * pulse;
    const left = pill.left + (pill.width - width) / 2;
    p.fill(pill.color);
    p.rect(x + left, y + pill.top, width, pill.height, Math.max(0, width) / 2);
  });
  void w;
  void h;
};

export const drawPlant: CellDraw = (p, x, y, w, h, colors, time) => {
  p.noStroke();
  p.fill(colors.coffee);
  p.rect(x, y, w, h);

  const cx = x + 94;
  const archLeft = 20;
  const archRight = w - 16;
  const half = (archRight - archLeft) / 2;
  const archTop = y + 37;
  const archBottom = y + h;
  const archCx = x + archLeft + half;
  p.fill(colors.cream);
  fillArch(p, archCx, archBottom, half, archTop);

  const potRadius = 60;
  const potCenterY = y + 241;
  p.fill(colors.brick);
  fillSemi(p, cx, potCenterY, potRadius, false);

  const { grow, hold } = MOTION.plant;
  const cycle = grow + hold + grow;
  const local = time <= 0 ? grow : wrap(time + grow, cycle);
  let growth = 0;
  if (local < grow) growth = local / grow;
  else if (local < grow + hold) growth = 1;
  else growth = 1 - (local - grow - hold) / grow;

  const leaves: { rootX: number; rootY: number; tipX: number; tipY: number; width: number }[] = [
    { rootX: cx, rootY: y + 112, tipX: cx, tipY: y + 54, width: 34 },
    { rootX: cx - 4, rootY: y + 148, tipX: cx - 52, tipY: y + 101, width: 32 },
    { rootX: cx + 4, rootY: y + 148, tipX: cx + 53, tipY: y + 100, width: 33 },
    { rootX: cx - 4, rootY: y + 197, tipX: cx - 55, tipY: y + 150, width: 33 },
    { rootX: cx + 5, rootY: y + 197, tipX: cx + 55, tipY: y + 149, width: 34 },
    { rootX: cx - 8, rootY: y + 206, tipX: cx - 51, tipY: y + 229, width: 25 },
    { rootX: cx + 8, rootY: y + 206, tipX: cx + 51, tipY: y + 230, width: 24 },
  ];
  const stemTop = y + 100;
  const stemSpan = potCenterY - stemTop;

  if (growth > 0.004) {
    const ctx = p.drawingContext as CanvasRenderingContext2D;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(archCx - half, archBottom);
    ctx.lineTo(archCx - half, archTop + half);
    ctx.arc(archCx, archTop + half, half, Math.PI, 0, false);
    ctx.lineTo(archCx + half, archBottom);
    ctx.closePath();
    ctx.clip();
    const stemEnd = potCenterY - growth * stemSpan;
    p.stroke(colors.olive);
    p.strokeWeight(2.5);
    p.strokeCap(p.ROUND);
    p.noFill();
    p.line(cx, potCenterY + 1, cx, stemEnd);
    p.noStroke();
    p.fill(colors.olive);
    for (const leaf of leaves) {
      const reach = (potCenterY - leaf.rootY) / stemSpan;
      const span = Math.max(0.04, Math.min(1, reach + 0.16) - reach);
      const opened = smooth(Math.min(1, Math.max(0, (growth - reach) / span)));
      if (opened <= 0.01) continue;
      const tipX = leaf.rootX + (leaf.tipX - leaf.rootX) * opened;
      const tipY = leaf.rootY + (leaf.tipY - leaf.rootY) * opened;
      if (leaf.rootX !== cx) {
        const dx = tipX - leaf.rootX;
        const dy = tipY - leaf.rootY;
        const len = Math.hypot(dx, dy) || 1;
        p.stroke(colors.olive);
        p.strokeWeight(2.5);
        p.line(cx, leaf.rootY, leaf.rootX + (dx / len) * len * 0.22, leaf.rootY + (dy / len) * len * 0.22);
        p.noStroke();
      }
      fillLeaf(p, leaf.rootX, leaf.rootY, tipX, tipY, leaf.width * opened);
    }
    ctx.restore();
  }
  void h;
};
