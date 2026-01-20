declare global {
  const createCanvas: (width: number, height: number) => void;
  const resizeCanvas: (width: number, height: number) => void;
  const background: (...args: number[]) => void;
  const fill: (...args: number[]) => void;
  const noStroke: () => void;
  const circle: (x: number, y: number, d: number) => void;
  const frameCount: number;
  const width: number;
  const height: number;
}

export {};
