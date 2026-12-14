export type Line = {
  text: string;
  size: number;
  color: string;
  font?: "display" | "italic";
  align?: "left" | "center" | "right";
  /** Fraction of the face width the full word should occupy. */
  span?: number;
  /** Horizontal center on a face that is partly occluded. */
  center?: number;
  /** Builds the word, then flashes. Follows the text, not a fixed spelling. */
  spell?: boolean;
  /** Stays put while the other lines on a typewriter face type. */
  hold?: boolean;
};
export type Face = {
  bg: string;
  text?: string;
  fg?: string;
  font?: "display" | "italic";
  lines?: Line[];
  rotate?: number;
  arrow?: boolean;
  /** Lineup types. Love wipes. Spell is marked on each line. */
  motion?: "type" | "love";
  /** Canvas transform applied before drawing, to match the face UV. */
  flip?: "x" | "y" | "xy";
  /** Face is not drawn and does not occlude. Used where two blocks share an edge. */
  hidden?: boolean;
};
export type Block = {
  id: string;
  x: number;
  y: number;
  z: number;
  w: number;
  h: number;
  d: number;
  px?: Face;
  py?: Face;
  pz?: Face;
  /** Only the top face. A box here would still hide whatever sits behind it. */
  topOnly?: boolean;
  /** Only the front face, for the narrow column behind the main block. */
  frontOnly?: boolean;
};
