<template>
  <section class="retro-page">
    <div ref="posterRef" class="poster">
      <div ref="sketchHost" class="sketch" aria-hidden="true"></div>
      <article class="card">
        <div class="card-inner">
          <h1>
            <span>Retro</span>
            <span class="patterns">Patterns</span>
          </h1>
          <div class="rule" aria-hidden="true">
            <span class="rule-line"></span>
            <svg class="star" viewBox="0 0 24 24">
              <path d="M12 0.6 14.7 9.3 23.4 12 14.7 14.7 12 23.4 9.3 14.7 0.6 12 9.3 9.3Z" />
            </svg>
            <span class="rule-line"></span>
          </div>
          <p class="save">Save Ideas</p>
        </div>
      </article>
    </div>
  </section>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";
import { mountRetroSketch } from "~/retro/sketch";

const posterRef = ref<HTMLElement | null>(null);
const sketchHost = ref<HTMLDivElement | null>(null);
let disposeSketch: (() => void) | null = null;
let pageAlive = true;

useHead({
  link: [
    { rel: "preconnect", href: "https://fonts.googleapis.com" },
    { rel: "preconnect", href: "https://fonts.gstatic.com", crossorigin: "anonymous" },
    {
      rel: "stylesheet",
      href: "https://fonts.googleapis.com/css2?family=Fraunces:SOFT,WONK,opsz,wght@0,1,144,800&family=Nunito:wght@800&display=swap",
    },
  ],
});

onMounted(() => {
  const host = sketchHost.value;
  const poster = posterRef.value;
  if (!host || !poster) return;
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      if (!pageAlive || !sketchHost.value || !posterRef.value) return;
      disposeSketch = mountRetroSketch(sketchHost.value, posterRef.value);
    });
  });
});

onBeforeUnmount(() => {
  pageAlive = false;
  disposeSketch?.();
  disposeSketch = null;
});
</script>

<style scoped>
.retro-page {
  margin: -32px -28px -48px;
  min-height: calc(100dvh - 80px);
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: 18px 14px 28px;
  box-sizing: border-box;
  background:
    radial-gradient(120% 80% at 50% 0%, rgba(90, 58, 32, 0.35), transparent 55%),
    #14110f;
}

.poster {
  --cream: #f2d5b0;
  --card: #f6e2c4;
  --grid: #fff6ea;
  --brick: #a0300b;
  --orange: #ce5215;
  --mustard: #d48c38;
  --olive: #685421;
  --coffee: #4b2b16;
  --ink: #3f2410;
  --rule: #5c4c24;
  --border: #9a6840;
  --u: calc(100cqw / 564);

  container-type: size;
  position: relative;
  width: min(100%, calc((100dvh - 6.5rem) * 2 / 3));
  aspect-ratio: 2 / 3;
  background: var(--cream);
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.28);
}

.sketch {
  position: absolute;
  inset: 0;
  overflow: hidden;
  z-index: 0;
}

.sketch :deep(canvas) {
  display: block;
  width: 100% !important;
  height: 100% !important;
}

.card {
  position: absolute;
  z-index: 1;
  left: calc(112 / 564 * 100%);
  top: calc(258 / 846 * 100%);
  width: calc(338 / 564 * 100%);
  height: calc(316 / 846 * 100%);
  box-sizing: border-box;
  padding: calc(var(--u) * 5);
  border: calc(var(--u) * 1.6) solid transparent;
  border-radius: calc(var(--u) * 42);
  background: var(--card);
  color: var(--ink);
}

.card-inner {
  position: relative;
  box-sizing: border-box;
  height: 100%;
  border: calc(var(--u) * 1.6) solid var(--border);
  border-radius: calc(var(--u) * 35);
  background: var(--card);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  padding: calc(var(--u) * 36) calc(var(--u) * 14) calc(var(--u) * 14);
  text-align: center;
}

.card-inner::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
  opacity: 0.09;
  mix-blend-mode: multiply;
  background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='140' height='140'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch' seed='7'/></filter><rect width='100%25' height='100%25' filter='url(%23n)'/></svg>");
  background-size: 140px 140px;
}

h1 {
  position: relative;
  z-index: 1;
  margin: 0;
  max-width: 100%;
  color: var(--ink);
  font-family: Fraunces, "Iowan Old Style", Palatino, "Palatino Linotype", Georgia, serif;
  font-weight: 800;
  font-optical-sizing: none;
  font-variation-settings: "SOFT" 0, "WONK" 1, "opsz" 144, "wght" 800;
  font-size: 16.8cqw;
  line-height: 0.86;
  letter-spacing: -0.045em;
}

h1 span {
  display: block;
  white-space: nowrap;
}

h1 .patterns {
  font-size: 15cqw;
  letter-spacing: -0.05em;
  margin-top: -0.08em;
}

.rule {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: calc(var(--u) * 8);
  width: 88%;
  margin-top: calc(var(--u) * 6);
}

.rule-line {
  flex: 1;
  height: calc(var(--u) * 1.6);
  background: var(--rule);
  border-radius: 999px;
}

.star {
  width: calc(var(--u) * 26);
  height: calc(var(--u) * 26);
  flex: none;
  display: block;
  fill: var(--orange);
}

.save {
  position: relative;
  z-index: 1;
  margin: calc(var(--u) * 22) 0 0;
  color: var(--olive);
  font-family: Nunito, "Avenir Next", "Trebuchet MS", "Helvetica Neue", sans-serif;
  font-weight: 800;
  font-size: calc(var(--u) * 32);
  letter-spacing: 0.04em;
  line-height: 1;
  white-space: nowrap;
}

@media (max-width: 720px) {
  .retro-page {
    margin: -24px -18px -40px;
    min-height: calc(100dvh - 112px);
    padding: 12px 8px 20px;
  }

  .poster {
    width: 100%;
  }
}

@media (hover: hover) and (pointer: fine) {
  .retro-page {
    min-height: 100dvh;
    margin-top: -32px;
    margin-bottom: -48px;
  }
}
</style>
