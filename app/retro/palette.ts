import type p5 from "p5";

export type Palette = {
  cream: string;
  card: string;
  grid: string;
  brick: string;
  orange: string;
  mustard: string;
  olive: string;
  coffee: string;
};

export type CellDraw = (
  p: p5,
  x: number,
  y: number,
  w: number,
  h: number,
  colors: Palette,
  time: number,
) => void;

export const readPalette = (el: HTMLElement): Palette => {
  const style = getComputedStyle(el);
  const pick = (name: string) => style.getPropertyValue(name).trim();
  return {
    cream: pick("--cream"),
    card: pick("--card"),
    grid: pick("--grid"),
    brick: pick("--brick"),
    orange: pick("--orange"),
    mustard: pick("--mustard"),
    olive: pick("--olive"),
    coffee: pick("--coffee"),
  };
};
