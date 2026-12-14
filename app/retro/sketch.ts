import type p5 from "p5";
import { DH, DW } from "./layout";
import { readPalette } from "./palette";
import { buildGrain, drawPoster } from "./poster";

/** Mount the poster sketch. The returned function removes the canvas and listeners. */
export const mountRetroSketch = (host: HTMLElement, poster: HTMLElement) => {
  let disposed = false;
  let instance: p5 | null = null;
  let grain: p5.Graphics | null = null;
  let observer: ResizeObserver | null = null;
  let resizeFrame = 0;
  let reduceMotion = false;
  let motionMedia: MediaQueryList | null = null;
  let onMotionChange: (() => void) | null = null;

  const stop = () => {
    disposed = true;
    cancelAnimationFrame(resizeFrame);
    if (motionMedia && onMotionChange) motionMedia.removeEventListener("change", onMotionChange);
    motionMedia = null;
    onMotionChange = null;
    observer?.disconnect();
    observer = null;
    grain?.remove();
    grain = null;
    instance?.remove();
    instance = null;
  };

  const resizeToHost = () => {
    if (!instance) return;
    const rect = host.getBoundingClientRect();
    const width = Math.max(1, Math.round(rect.width));
    const height = Math.max(1, Math.round(rect.height));
    if (instance.width === width && instance.height === height) {
      instance.redraw();
      return;
    }
    instance.resizeCanvas(width, height);
    instance.redraw();
  };

  void (async () => {
    const colors = readPalette(poster);
    const p5Module = await import("p5");
    if (disposed) return;
    const P5 = p5Module.default;

    motionMedia = window.matchMedia("(prefers-reduced-motion: reduce)");
    reduceMotion = motionMedia.matches;
    onMotionChange = () => {
      reduceMotion = motionMedia?.matches ?? false;
      if (!instance) return;
      if (reduceMotion) {
        instance.noLoop();
        instance.redraw();
      } else {
        instance.loop();
      }
    };
    motionMedia.addEventListener("change", onMotionChange);

    instance = new P5((p: p5) => {
      p.setup = () => {
        const rect = host.getBoundingClientRect();
        p.pixelDensity(Math.min(2, window.devicePixelRatio || 1));
        p.createCanvas(Math.max(1, Math.round(rect.width)), Math.max(1, Math.round(rect.height)));
        grain = buildGrain(p);
        if (reduceMotion) p.noLoop();
      };

      p.draw = () => {
        const time = reduceMotion ? 0 : p.millis() / 1000;
        p.push();
        p.scale(p.width / DW, p.height / DH);
        drawPoster(p, colors, time, grain);
        p.pop();
      };
    }, host);

    if (disposed) {
      if (motionMedia && onMotionChange) motionMedia.removeEventListener("change", onMotionChange);
      motionMedia = null;
      onMotionChange = null;
      grain?.remove();
      grain = null;
      instance.remove();
      instance = null;
      return;
    }

    observer = new ResizeObserver(() => {
      cancelAnimationFrame(resizeFrame);
      resizeFrame = requestAnimationFrame(resizeToHost);
    });
    observer.observe(poster);
  })();

  return stop;
};
