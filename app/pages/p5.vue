<template>
  <section class="page">
    <header>
      <h1>p5.js Playground</h1>
      <p>這頁使用 global mode，寫法和 OpenProcessing 一樣。</p>
    </header>

    <ClientOnly>
      <div ref="sketchHost" class="sketch-host"></div>
    </ClientOnly>

    <div class="note">
      <p>
        直接改 <code>setup()</code> / <code>draw()</code> 內容即可練習，<code>circle</code>、
        <code>frameCount</code> 都不需要加 <code>p.</code>
      </p>
    </div>
  </section>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";

const sketchHost = ref<HTMLDivElement | null>(null);
let p5Instance: { remove: () => void } | null = null;
let resizeHandler: (() => void) | null = null;

onMounted(async () => {
  if (!sketchHost.value) return;
  const p5Module = await import("p5");
  const p5 = p5Module.default;

  // Global mode: expose functions on window so p5 can pick them up.
  const globalScope = window as unknown as Record<string, unknown>;

  globalScope.setup = () => {
    if (!sketchHost.value) return;
    createCanvas(sketchHost.value.clientWidth, 360);
    noStroke();
  };

  globalScope.draw = () => {
    background(10, 10, 20);
    const radius = 40 + Math.sin(frameCount * 0.05) * 24;
    fill(90, 200, 255);
    circle(width / 2, height / 2, radius * 2);
    fill(255, 120, 180, 180);
    circle(width / 2 + Math.sin(frameCount * 0.03) * 140, height / 2, 24);
  };

  globalScope.windowResized = () => {
    if (!sketchHost.value) return;
    resizeCanvas(sketchHost.value.clientWidth, 360);
  };

  p5Instance = new p5(undefined, sketchHost.value);

  resizeHandler = () => {
    if (!sketchHost.value) return;
    resizeCanvas(sketchHost.value.clientWidth, 360);
  };

  window.addEventListener("resize", resizeHandler);
});

onBeforeUnmount(() => {
  if (resizeHandler) {
    window.removeEventListener("resize", resizeHandler);
  }
  if (p5Instance) {
    p5Instance.remove();
  }

  const globalScope = window as unknown as Record<string, unknown>;
  delete globalScope.setup;
  delete globalScope.draw;
  delete globalScope.windowResized;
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
  min-height: 360px;
  border-radius: 16px;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: #05050a;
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
