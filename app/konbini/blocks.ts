import { copy } from "./copy";
import type { Block, Line } from "./types";

const spell = (text: string, size: number, color: string, extra: Partial<Line> = {}): Line => ({
  text,
  size,
  color,
  spell: true,
  ...extra,
});

const lineupFace = {
  bg: "BLUE",
  motion: "type" as const,
  lines: [
    ...copy.lineup.map((text) => ({ text, size: 0.2, color: "YELLOW", align: "left" as const })),
    { text: copy.credit, size: 0.07, color: "WHITE", align: "right" as const, hold: true },
  ],
};

const columnRear = 4.69;
const columnSide = 0.86;
const columnFootprint = { x: -3.88, z: columnRear - columnSide, w: columnSide, d: columnSide };

export const blocks: Block[] = [
  // Master corner is world (0, y, 0). Front (-X) runs toward -Z, side (+Z) runs toward +X.
  {
    id: "band-kon",
    // Front face runs to the shared fold edge (X=0, Z=0). The +Z face would
    // lie on the STAGE face, so it stays undrawn.
    x: -0.62,
    y: 0,
    z: 0,
    w: 0.62,
    h: 2.5,
    d: 8.2,
    px: { bg: "WHITE" },
    py: { bg: "WHITE" },
    pz: { bg: "WHITE", hidden: true },
  },
  {
    id: "band-stage",
    x: -7.6,
    y: 0,
    z: 0,
    w: 7.6,
    h: 2.5,
    d: 0.62,
    px: { bg: "WHITE", hidden: true },
    py: { bg: "WHITE" },
    pz: { bg: "WHITE" },
  },
  {
    id: "lineup",
    // Right edge and top sit on the fold: Z=0 and Y=0. Side and top stay undrawn
    // so they don't paint green over the yellow face or the band.
    x: -0.62,
    y: -5.12,
    z: 0,
    w: 0.62,
    h: 5.12,
    d: 8.2,
    px: lineupFace,
    py: { bg: "BG", hidden: true },
    pz: { bg: "BG", hidden: true },
  },
  {
    id: "base-black",
    // Same width as the yellow face above. Shared top edge is that face's full bottom edge, X 0–3.8.
    x: -3.8,
    y: -5.5,
    z: 0,
    w: 3.8,
    h: 2.84,
    d: 0.62,
    px: { bg: "BG", hidden: true },
    py: { bg: "BLACK" },
    pz: { bg: "BLACK" },
  },
  {
    id: "base-yellow",
    // Fold half of the main face. Equal width with the red half, split at the midpoint X=3.8.
    x: -3.8,
    y: -2.66,
    z: 0,
    w: 3.8,
    h: 2.66,
    d: 0.62,
    px: { bg: "BG", hidden: true },
    py: { bg: "YELLOW" },
    pz: { bg: "YELLOW", lines: [spell(copy.ini, 0.78, "RED")] },
  },
  {
    id: "base-red",
    // Right half of the main face, from the midpoint to the STAGE band's right end.
    x: -7.6,
    y: -2.66,
    z: 0,
    w: 3.8,
    h: 2.66,
    d: 0.62,
    px: { bg: "BG" },
    py: { bg: "RED" },
    pz: { bg: "RED", lines: [spell(copy.ini, 0.78, "YELLOW")] },
  },
  {
    id: "step-b",
    // Medium red block, rejoined to the corrected black face's right edge at X=3.8.
    x: -5.15,
    y: -3.85,
    z: 0,
    w: 1.35,
    h: 1.19,
    d: 0.62,
    px: { bg: "BG" },
    py: { bg: "RED" },
    pz: { bg: "RED", lines: [spell(copy.ini, 0.5, "YELLOW")] },
  },
  {
    id: "step-c",
    // Small red block on the medium block's right. Yellow INI on the STAGE-facing side.
    x: -5.75,
    y: -3.25,
    z: 0,
    w: 0.6,
    h: 0.59,
    d: 0.62,
    px: { bg: "BG" },
    py: { bg: "RED" },
    pz: { bg: "RED", lines: [spell(copy.ini, 0.72, "YELLOW")] },
  },
  {
    id: "step-a",
    // Small red block under the medium block. Yellow INI on the same facing side.
    x: -4.5,
    y: -4.55,
    z: 0,
    w: 0.7,
    h: 0.7,
    d: 0.62,
    px: { bg: "BG" },
    py: { bg: "RED" },
    pz: { bg: "RED", lines: [spell(copy.ini, 0.72, "YELLOW")] },
  },
  {
    id: "platform",
    // Flat date on the STAGE band's top edge. Back edge is the bottom of the blue B face. No side faces.
    x: -2.8,
    y: 2.5,
    z: 0,
    w: 2.8,
    h: 0,
    d: 4,
    topOnly: true,
    py: { bg: "BLACK", lines: [{ text: copy.date, size: 0.78, color: "YELLOW" }] },
  },
  {
    id: "date",
    // Bottom sits on the white band (Y=2.5). Top stays at 5.22.
    // Green face (Z=-4) meets the zero-thickness date plane's rear edge.
    x: -2.8,
    y: 2.5,
    z: 4,
    w: 2.8,
    h: 2.72,
    d: 4.2,
    px: { bg: "YELLOW", arrow: true },
    py: { bg: "BLACK", lines: [{ text: copy.date, size: 0.78, color: "YELLOW" }] },
    pz: {
      bg: "LIME",
      motion: "love",
      lines: copy.love.map((text) => ({ text, size: 0.28, color: "WHITE" })),
    },
  },
  {
    id: "kon",
    // Upper layer. The right face ends on the STAGE band's right corner.
    x: -7.6,
    y: 5.04,
    z: 0,
    w: 4.8,
    h: 2.61,
    d: 4,
    px: { bg: "YELLOW", lines: [spell(copy.fun, 0.86, "BLUE_DEEP")] },
    py: {
      bg: "BLUE",
      lines: copy.stage.map((text, index) => ({
        text,
        size: index === copy.stage.length - 1 ? 0.28 : 0.22,
        color: "YELLOW",
        font: "italic" as const,
      })),
    },
    pz: { bg: "YELLOW" },
  },
  {
    id: "bee",
    // Lower layer. Same right edge as the upper layer and the STAGE band.
    x: -7.6,
    y: 2.5,
    z: 0,
    w: 4.8,
    h: 2.54,
    d: 4,
    px: { bg: "BLUE", lines: [{ text: copy.cal, size: 0.82, color: "RED" }] },
    py: { bg: "BLUE_DEEP" },
    pz: { bg: "RED", lines: [spell(copy.ini, 0.72, "YELLOW")] },
  },
  {
    id: "shard-left",
    // Red top and yellow front. Front edge tucks behind the date's extended back edge.
    x: -2.8,
    y: 3.4,
    z: 8.24,
    w: 1.36,
    h: 1.82,
    d: 1.93,
    px: { bg: "YELLOW", lines: [spell(copy.fun, 0.62, "BLUE_DEEP")] },
    py: { bg: "RED" },
    pz: { bg: "RED" },
  },
  {
    id: "shard-b",
    // The small black top between the two red tops. A plane, so it cannot hide them.
    x: -3.73,
    y: 5.22,
    z: 7.56,
    w: 0.9,
    h: 0.02,
    d: 0.9,
    topOnly: true,
    py: { bg: "BLACK" },
  },
  {
    id: "shard-a",
    // Higher red top. Yellow left face, green right face. Front corner and
    // the green face's bottom edge are on the poster points.
    x: -2.87,
    y: 6.66,
    z: columnRear,
    w: 1.46,
    h: 1.39,
    d: 1.93,
    px: { bg: "YELLOW", lines: [spell(copy.fun, 0.7, "BLUE_DEEP")] },
    py: { bg: "RED" },
    pz: { bg: "BG" },
  },
  {
    id: "plat-a",
    // Horizontal landing from the green wall to the date's rear edge.
    x: columnFootprint.x,
    y: 6.66 - 0.012,
    z: 2.61,
    w: 2.47,
    h: 0,
    d: columnRear - 2.61,
    topOnly: true,
    py: { bg: "YELLOW" },
  },
  {
    id: "col-low",
    ...columnFootprint,
    y: 6.66,
    h: 0.63,
    frontOnly: true,
    px: { bg: "YELLOW", lines: [spell(copy.ko, 0.96, "BLUE_DEEP", { span: 0.42, center: 0.27 })] },
  },
  {
    id: "col-red",
    ...columnFootprint,
    y: 7.29,
    h: 0.61,
    frontOnly: true,
    px: { bg: "RED" },
  },
  {
    id: "col-up",
    ...columnFootprint,
    y: 7.9,
    h: 0.63,
    frontOnly: true,
    px: { bg: "YELLOW", lines: [spell(copy.fun, 0.96, "BLUE_DEEP", { span: 0.67 })] },
  },
  {
    id: "col-top",
    ...columnFootprint,
    y: 8.53 - 0.012,
    h: 0,
    topOnly: true,
    py: { bg: "BLACK" },
  },
];
