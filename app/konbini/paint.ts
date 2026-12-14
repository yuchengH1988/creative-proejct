import { resolveColor } from "./palettes";
import type { Face, Line } from "./types";

export const SPELL_PERIODS = [2.2, 3.15, 4.4];
const LOVE_LINE = 0.5;
const LOVE_REVEAL = 0.42;
const LOVE_HOLD = 0.9;
const LOVE_CLEAR = 0.45;
const LOVE_PHASE = LOVE_LINE * 2 + LOVE_REVEAL + LOVE_HOLD + LOVE_CLEAR;
const LOVE_DIRS = ["ltr", "ttb", "btu"] as const;

export const loveFrame = (index: number, time: number) => {
  const cycle = LOVE_PHASE * LOVE_DIRS.length;
  const t = time % cycle;
  const phase = Math.floor(t / LOVE_PHASE);
  const local = t - phase * LOVE_PHASE;
  const dir = LOVE_DIRS[phase] ?? "ltr";
  const start = index * LOVE_LINE;
  const holdEnd = LOVE_LINE * 2 + LOVE_REVEAL + LOVE_HOLD;
  let progress = 0;
  if (local >= start && local < start + LOVE_REVEAL) progress = (local - start) / LOVE_REVEAL;
  else if (local >= start + LOVE_REVEAL && local < holdEnd) progress = 1;
  else if (local >= holdEnd) progress = Math.max(0, 1 - (local - holdEnd) / LOVE_CLEAR);
  return { progress, dir };
};

export const motionOf = (face?: Face) => {
  if (!face) return "still" as const;
  if (face.arrow) return "arrow" as const;
  if (face.motion === "type" || face.motion === "love") return face.motion;
  if (face.lines?.some((line) => line.spell)) return "spell" as const;
  return "still" as const;
};

const spellFrame = (word: string, time: number, period: number) => {
  const steps = Math.max(word.length, 1);
  const u = (time % period) / period;
  const build = 0.52;
  if (u < build) {
    const step = Math.min(steps, Math.floor((u / build) * steps) + 1);
    return { text: word.slice(0, step), alpha: 1 };
  }
  const segment = Math.min(5, Math.floor(((u - build) / (1 - build)) * 6));
  return { text: word, alpha: segment % 2 === 0 ? 1 : 0 };
};

export const loadFonts = async () => {
  const id = "konbini-poster-fonts";
  if (!document.getElementById(id)) {
    const link = document.createElement("link");
    link.id = id;
    link.rel = "stylesheet";
    link.href =
      "https://fonts.googleapis.com/css2?family=Archivo+Black&family=Archivo:ital,wght@1,800&display=swap";
    document.head.appendChild(link);
  }
  await Promise.all([
    document.fonts.load('400 80px "Archivo Black"'),
    document.fonts.load("italic 800 48px Archivo"),
    document.fonts.ready,
  ]);
};

const paint = (width: number, height: number, draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void) => {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(32, Math.round(width));
  canvas.height = Math.max(32, Math.round(height));
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  draw(ctx, canvas.width, canvas.height);
  return canvas;
};

const applyFlip = (ctx: CanvasRenderingContext2D, w: number, h: number, flip?: Face["flip"]) => {
  if (flip === "x" || flip === "xy") {
    ctx.translate(w, 0);
    ctx.scale(-1, 1);
  }
  if (flip === "y" || flip === "xy") {
    ctx.translate(0, h);
    ctx.scale(1, -1);
  }
};

export const canvasFont = (size: number, kind?: "display" | "italic") =>
  kind === "italic"
    ? `italic 800 ${Math.max(size, 1)}px Archivo, "Arial Black", sans-serif`
    : `${Math.max(size, 1)}px "Archivo Black", Impact, sans-serif`;

const drawFitted = (
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxW: number,
  maxH: number,
  color: string,
  kind?: "display" | "italic",
  align: CanvasTextAlign = "center",
) => {
  ctx.save();
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.font = canvasFont(maxH, kind);
  const measured = Math.max(ctx.measureText(text).width, 1);
  ctx.translate(x, y);
  if (measured > maxW) ctx.scale(maxW / measured, 1);
  ctx.fillText(text, 0, 0);
  ctx.restore();
};

const drawSpanned = (
  ctx: CanvasRenderingContext2D,
  text: string,
  full: string,
  x: number,
  y: number,
  faceW: number,
  faceH: number,
  span: number,
  color: string,
  kind: Line["font"],
  align: CanvasTextAlign,
) => {
  ctx.save();
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.font = canvasFont(faceH, kind);
  const metrics = ctx.measureText(full);
  const inkWidth = Math.max(metrics.actualBoundingBoxLeft + metrics.actualBoundingBoxRight, 1);
  const inkHeight = Math.max(metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent, 1);
  const scaleY = (faceH * 0.84) / inkHeight;
  ctx.translate(x, y + ((metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) * scaleY) / 2);
  ctx.scale((faceW * span) / inkWidth, scaleY);
  if (text) ctx.fillText(text, 0, 0);
  ctx.restore();
};

const drawArrowGlyph = (ctx: CanvasRenderingContext2D, x: number, y: number, aw: number, ah: number) => {
  ctx.beginPath();
  ctx.moveTo(x + aw * 0.14, y);
  ctx.lineTo(x + aw * 0.86, y);
  ctx.lineTo(x + aw * 0.86, y + ah * 0.46);
  ctx.lineTo(x + aw, y + ah * 0.46);
  ctx.lineTo(x + aw * 0.5, y + ah);
  ctx.lineTo(x, y + ah * 0.46);
  ctx.lineTo(x + aw * 0.14, y + ah * 0.46);
  ctx.closePath();
  ctx.fill();
};

const typewriterState = (lines: Line[], time: number) => {
  const names = lines.filter((line) => !line.hold);
  const charTime = 0.085;
  const gap = 0.38;
  const hold = 1.15;
  const cycle = names.reduce((sum, line) => sum + line.text.length * charTime + gap, hold);
  let t = time % cycle;
  return names.map((line) => {
    const cost = line.text.length * charTime;
    if (t < 0) return "";
    if (t < cost) {
      const text = line.text.slice(0, Math.floor(t / charTime));
      t = -1;
      return text;
    }
    t -= cost + gap;
    return line.text;
  });
};

export const renderFace = (
  ctx: CanvasRenderingContext2D,
  face: Face,
  w: number,
  h: number,
  time: number,
  period: number,
) => {
  const motion = motionOf(face);
  ctx.save();
  applyFlip(ctx, w, h, face.flip);
  ctx.fillStyle = resolveColor(face.bg);
  ctx.fillRect(-4, -4, w + 8, h + 8);

  if (motion === "arrow") {
    const cell = h;
    const offset = ((time * cell) / 1.35) % cell;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, w, h);
    ctx.clip();
    ctx.fillStyle = resolveColor("BLACK");
    for (let y = -cell + offset; y < h + cell; y += cell) {
      drawArrowGlyph(ctx, w * 0.06, y + cell * 0.06, w * 0.88, cell * 0.88);
    }
    ctx.restore();
    ctx.restore();
    return;
  }

  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.rotate(((face.rotate ?? 0) * Math.PI) / 180);
  ctx.translate(-w / 2, -h / 2);

  if (face.lines?.length && (motion === "type" || motion === "love" || motion === "spell")) {
    const total = face.lines.reduce((sum, line) => sum + line.size, 0);
    let cursor = (h * (1 - total)) / 2;
    const typed = motion === "type" ? typewriterState(face.lines, time) : [];
    let typedIndex = 0;
    face.lines.forEach((line, index) => {
      const band = h * line.size;
      const align = line.align ?? "center";
      const anchor = w * (line.center ?? (align === "left" ? 0.045 : align === "right" ? 0.955 : 0.5));
      let text = line.text;
      let alpha = 1;
      if (motion === "type" && !line.hold) {
        text = typed[typedIndex] ?? "";
        typedIndex += 1;
      } else if (line.spell) {
        const frame = spellFrame(line.text, time, period);
        text = frame.text;
        alpha = frame.alpha;
      }
      if (motion === "love") {
        const { progress, dir } = loveFrame(index, time);
        ctx.save();
        ctx.beginPath();
        if (dir === "ltr") ctx.rect(0, cursor, w * progress, band);
        else if (dir === "ttb") ctx.rect(0, cursor, w, band * progress);
        else ctx.rect(0, cursor + band * (1 - progress), w, band * progress);
        ctx.clip();
      }
      if (text || line.span) {
        ctx.save();
        ctx.globalAlpha = alpha;
        if (line.span) {
          drawSpanned(ctx, text, line.text, anchor, cursor + band / 2, w, band, line.span, resolveColor(line.color), line.font, align);
        } else {
          drawFitted(
            ctx,
            text,
            anchor,
            cursor + band / 2,
            align === "center" ? w * 0.94 : w * 0.9,
            band * 0.9,
            resolveColor(line.color),
            line.font,
            align,
          );
        }
        ctx.restore();
      }
      if (motion === "love") ctx.restore();
      cursor += band;
    });
  } else if (face.lines?.length) {
    const total = face.lines.reduce((sum, line) => sum + line.size, 0);
    let cursor = (h * (1 - total)) / 2;
    for (const line of face.lines) {
      const band = h * line.size;
      const align = line.align ?? "center";
      const anchor = align === "left" ? w * 0.045 : align === "right" ? w * 0.955 : w / 2;
      if (line.span) {
        drawSpanned(ctx, line.text, line.text, w / 2, cursor + band / 2, w, band, line.span, resolveColor(line.color), line.font);
      } else {
        drawFitted(
          ctx,
          line.text,
          anchor,
          cursor + band / 2,
          align === "center" ? w * 0.94 : w * 0.9,
          band * 0.9,
          resolveColor(line.color),
          line.font,
          align,
        );
      }
      cursor += band;
    }
  } else if (face.text) {
    const rows = face.text.split("\n");
    const band = h / rows;
    rows.forEach((row, index) => {
      drawFitted(ctx, row, w / 2, band * index + band / 2, w * 0.94, band * 0.9, resolveColor(face.fg ?? "WHITE"), face.font);
    });
  }
  ctx.restore();
  ctx.restore();
};

export const drawFace = (face: Face, uw: number, vh: number, time = 0, period = SPELL_PERIODS[0]) => {
  const scale = 72;
  return paint(uw * scale, vh * scale, (ctx, w, h) => renderFace(ctx, face, w, h, time, period));
};
