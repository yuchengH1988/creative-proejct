<template>
  <section class="page">
    <header>
      <h1>p5.js Image Bands</h1>
      <p>等寬 band 切片 + y 軸位移 + 輕量 noise 疊層。</p>
    </header>

    <ClientOnly>
      <div ref="sketchHost" class="sketch-host"></div>
    </ClientOnly>

    <div class="note">
      <p>
        圖片路徑：<code>public/images/6.jpg</code>。直接改 sketch 內的
        <code>setup()</code> / <code>draw()</code> 即可。
      </p>
    </div>
  </section>
</template>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref } from "vue";
import type p5 from "p5";

const sketchHost = ref<HTMLDivElement | null>(null);
let p5Instance: p5 | null = null;

const canvasSize = (host: HTMLElement) => {
  const w = host.clientWidth;
  if (w > 0) return Math.min(w, 720);
  return 720;
};

onMounted(async () => {
  await nextTick();
  const host = sketchHost.value;
  if (!host) return;

  // 等版面算完，避免 clientWidth 為 0
  await new Promise<void>((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
  });

  const p5Module = await import("p5");
  const P5 = p5Module.default;

  p5Instance = new P5((p: p5) => {
    let img: p5.Image | p5.Graphics | null = null;
    let bandLayer: p5.Graphics;
    let sourceLayer: p5.Graphics;

    const createPlaceholder = () => {
      const g = p.createGraphics(720, 720);
      g.pixelDensity(1);
      for (let y = 0; y < g.height; y++) {
        const t = y / g.height;
        const r = p.lerp(40, 220, t);
        const gr = p.lerp(60, 160, 1 - t);
        const b = p.lerp(120, 90, p.sin(t * p.PI) * 0.5 + 0.5);
        g.stroke(r, gr, b);
        g.line(0, y, g.width, y);
      }
      for (let i = 0; i < 24; i++) {
        g.noStroke();
        g.fill(255, 200, 120, p.random(30, 90));
        g.ellipse(p.random(g.width), p.random(g.height), p.random(80, 220));
      }
      return g;
    };

    const drawCoverImage = (
      g: p5 | p5.Graphics,
      source: p5.Image | p5.Graphics,
      targetW: number,
      targetH: number,
      scaleAmount: number,
      yOffset: number,
    ) => {
      const imgRatio = source.width / source.height;
      const canvasRatio = targetW / targetH;

      let drawW: number;
      let drawH: number;

      if (imgRatio > canvasRatio) {
        drawH = targetH * scaleAmount;
        drawW = drawH * imgRatio;
      } else {
        drawW = targetW * scaleAmount;
        drawH = drawW / imgRatio;
      }

      const x = (targetW - drawW) / 2;
      const y = (targetH - drawH) / 2 + yOffset;

      g.image(source, x, y, drawW, drawH);
    };

    const createLayers = () => {
      bandLayer = p.createGraphics(p.width, p.height);
      bandLayer.pixelDensity(1);

      sourceLayer = p.createGraphics(p.width, p.height + 120);
      sourceLayer.pixelDensity(1);
    };

    const drawSourceLayer = () => {
      if (!img) return;
      sourceLayer.clear();
      drawCoverImage(sourceLayer, img, p.width, p.height + 120, 1.06, 0);
    };

    const drawDisplacedBands = () => {
      bandLayer.clear();

      const bandCount = 8;
      const bandW = p.width / bandCount;
      const t = p.frameCount * 0.08;
      const paddingY = 60;

      for (let i = 0; i < bandCount; i++) {
        const x = i * bandW;

        const noiseOffset = p.map(p.noise(i * 0.7, t * 0.35), 0, 1, -3, 3);
        const waveOffset = p.sin(t * 1.5 + i * 0.8) * 60;
        const slowWaveOffset = p.sin(t * 0.55 + i * 1.4) * 3;
        const steppedOffset = i % 2 === 0 ? -2 : 2;

        let finalOffset = noiseOffset + waveOffset + slowWaveOffset + steppedOffset;
        finalOffset = p.constrain(finalOffset, -200, 200);

        bandLayer.image(
          sourceLayer,
          x,
          0,
          bandW,
          p.height,
          x,
          paddingY + finalOffset,
          bandW,
          p.height,
        );
      }

      bandLayer.noStroke();
      bandLayer.fill(255, 245, 225, 14);
      bandLayer.rect(0, 0, p.width, p.height);
    };

    const drawNoiseOverlay = () => {
      p.loadPixels();
      if (!p.pixels) return;

      const px = p.pixels;
      for (let i = 0; i < px.length; i += 4) {
        const n = p.random(-10, 10);
        px[i]! += n;
        px[i + 1]! += n;
        px[i + 2]! += n;
      }

      p.updatePixels();
    };

    p.setup = async () => {
      const size = canvasSize(host);
      p.createCanvas(size, size);
      p.pixelDensity(1);

      try {
        img = await p.loadImage("/images/6.jpg");
      } catch {
        img = null;
      }

      if (!img || img.width === 0) {
        img = createPlaceholder();
      }

      createLayers();
    };

    p.draw = () => {
      if (!img || !bandLayer || !sourceLayer) return;

      p.background(240);

      drawCoverImage(p, img, p.width, p.height, 1.0, 0);
      drawSourceLayer();
      drawDisplacedBands();
      p.image(bandLayer, 0, 0);
      drawNoiseOverlay();
    };

    p.windowResized = () => {
      const size = canvasSize(host);
      p.resizeCanvas(size, size);
      createLayers();
    };
  }, host);
});

onBeforeUnmount(() => {
  p5Instance?.remove();
  p5Instance = null;
});
</script>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

h1 {
  margin: 0 0 8px;
}

p {
  margin: 0;
  color: rgba(255, 255, 255, 0.7);
}

.sketch-host {
  width: 100%;
  max-width: 720px;
  min-height: 320px;
  aspect-ratio: 1;
  border-radius: 16px;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: #05050a;
}

/* p5 會把 canvas 掛在 sketchHost 裡 */
.sketch-host :deep(canvas) {
  display: block;
  width: 100% !important;
  height: 100% !important;
}

.note {
  padding: 12px 16px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.08);
  font-size: 0.95rem;
}

code {
  font-family: "SFMono-Regular", "Consolas", "Liberation Mono", monospace;
  font-size: 0.9rem;
  color: #f6f1ff;
}
</style>
