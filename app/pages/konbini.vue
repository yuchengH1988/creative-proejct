<template>
  <section class="poster-page" :style="{ '--poster-bg': activePalette.BG }">
    <h1 class="sr">{{ copy.title }}</h1>
    <div class="paper" aria-hidden="true"></div>
    <div ref="grainEl" class="grain" aria-hidden="true"></div>
    <div class="frame">
      <div ref="host" class="host"></div>
      <p ref="loveEl" class="corner love"><span v-for="(line, index) in copy.love" :key="index">{{ line }}</span></p>
      <div class="corner lockup">
        <span class="kmark" aria-hidden="true"><i /><i /><i /></span>
        <span>{{ copy.lockup }}</span>
      </div>
    </div>
    <aside class="palette">
        <p class="palette-name">{{ activePalette.name }}</p>
        <div class="swatches">
          <button
            v-for="palette in paletteList"
            :key="palette.id"
            type="button"
            class="swatch"
            :class="{ on: palette.id === activePalette.id }"
            :aria-label="palette.name"
            :aria-pressed="palette.id === activePalette.id"
            @click="setActivePalette(palette)"
          >
            <i :style="{ background: palette.BG }"></i>
            <i :style="{ background: palette.BLUE }"></i>
            <i :style="{ background: palette.YELLOW }"></i>
            <i :style="{ background: palette.RED }"></i>
          </button>
        </div>
        <button type="button" class="json-toggle" :aria-expanded="jsonOpen" @click="jsonOpen = !jsonOpen">JSON</button>
        <form v-if="jsonOpen" class="json-form" @submit.prevent="applyJson">
          <label class="sr" for="palette-json">貼上色票 JSON</label>
          <textarea id="palette-json" v-model="jsonText" rows="7" spellcheck="false" placeholder='{"BG":"#442450","BLUE":"#280F42","BLUE_DEEP":"#1B0B2E","YELLOW":"#E2F36A","RED":"#AF2156","LIME":"#006859"}'></textarea>
          <p v-if="jsonError" class="json-error">{{ jsonError }}</p>
          <button type="submit">套用</button>
        </form>
    </aside>
  </section>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";
import { useRoute } from "vue-router";
import { copy } from "~/konbini/copy";
import { loadFonts } from "~/konbini/paint";
import { activePalette, applyJsonPalette, paletteList, setActivePalette } from "~/konbini/palettes";
import { mountKonbiniScene } from "~/konbini/scene";

const route = useRoute();
const requested = typeof route.query.palette === "string" ? route.query.palette : "";
const initial = paletteList.value.find((item) => item.id === requested);
if (initial) setActivePalette(initial);

const host = ref<HTMLDivElement | null>(null);
const loveEl = ref<HTMLElement | null>(null);
const grainEl = ref<HTMLElement | null>(null);
const jsonOpen = ref(false);
const jsonText = ref("");
const jsonError = ref("");
let disposeScene: (() => void) | null = null;

const applyJson = () => {
  try {
    applyJsonPalette(jsonText.value);
    jsonError.value = "";
    jsonOpen.value = false;
  } catch (error) {
    jsonError.value = error instanceof Error ? error.message : "無法讀取這份 JSON";
  }
};

onMounted(async () => {
  const el = host.value;
  if (!el) return;
  await loadFonts();
  if (!host.value) return;
  disposeScene = await mountKonbiniScene(el, {
    love: loveEl.value,
    grain: grainEl.value,
  });
});

onBeforeUnmount(() => {
  disposeScene?.();
  disposeScene = null;
});
</script>

<style scoped>
.poster-page {
  position: relative;
  margin: -32px -28px -48px;
  height: calc(100dvh - 72px);
  background: var(--poster-bg, #442450);
  display: grid;
  place-items: center;
  container-type: size;
}

.frame {
  position: relative;
  width: min(100%, calc(100cqh * 723 / 1024));
  aspect-ratio: 723 / 1024;
  max-height: 100%;
  background: var(--poster-bg, #442450);
}

.host {
  position: absolute;
  inset: 0;
}

.host :deep(canvas) {
  display: block;
  width: 100%;
  height: 100%;
  filter: contrast(1.08) saturate(0.86);
}

.corner {
  position: absolute;
  z-index: 2;
  color: #fff;
  font-family: "Archivo Black", Impact, sans-serif;
  pointer-events: none;
}

.paper,
.grain {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 3;
}

.paper {
  background:
    radial-gradient(120% 80% at 50% 40%, rgba(255, 236, 196, 0.16), transparent 55%),
    #e4c98a;
  mix-blend-mode: multiply;
  opacity: 0.26;
}

.grain {
  opacity: 0.38;
  mix-blend-mode: overlay;
  background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%25' height='100%25' filter='url(%23n)'/></svg>");
  background-size: 180px 180px;
}

.love {
  left: 3.4%;
  bottom: 2.2%;
  margin: 0;
  font-size: clamp(14px, 2.2vw, 28px);
  line-height: 0.86;
}

.love span {
  display: block;
}

.palette {
  position: absolute;
  z-index: 4;
  right: 16px;
  bottom: 16px;
  width: min(228px, 46%);
  display: grid;
  gap: 6px;
  justify-items: end;
  color: #fff8ee;
  font-family: Archivo, "Helvetica Neue", sans-serif;
}

.palette-name {
  margin: 0;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.04em;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.45);
}

.swatches {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 6px;
}

.swatch {
  width: 28px;
  height: 28px;
  padding: 3px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1px;
  border: 1px solid rgba(255, 248, 238, 0.7);
  border-radius: 4px;
  background: rgba(10, 10, 10, 0.35);
  cursor: pointer;
}

.swatch i {
  display: block;
}

.swatch.on {
  outline: 2px solid #fff8ee;
  outline-offset: 1px;
}

.json-toggle,
.json-form button {
  border: 0;
  border-radius: 4px;
  background: rgba(10, 10, 10, 0.72);
  color: #fff8ee;
  font: 800 11px Archivo, "Helvetica Neue", sans-serif;
  letter-spacing: 0.06em;
  padding: 4px 8px;
  cursor: pointer;
}

.json-form {
  width: 100%;
  display: grid;
  gap: 6px;
}

.json-form textarea {
  width: 100%;
  box-sizing: border-box;
  resize: vertical;
  border: 0;
  border-radius: 4px;
  padding: 6px;
  background: rgba(10, 10, 10, 0.82);
  color: #fff8ee;
  font: 11px/1.35 ui-monospace, SFMono-Regular, Menlo, monospace;
}

.json-error {
  margin: 0;
  color: #ffd2d0;
  font-size: 11px;
}

.lockup {
  right: 4%;
  bottom: 3.4%;
  display: flex;
  align-items: center;
  gap: 8px;
  font-family: Archivo, "Helvetica Neue", sans-serif;
  font-style: italic;
  font-weight: 800;
  font-size: clamp(14px, 2.1vw, 26px);
  letter-spacing: -0.04em;
}

.kmark {
  position: relative;
  width: 1.35em;
  height: 1.15em;
  display: inline-block;
}

.kmark i {
  position: absolute;
  display: block;
}

.kmark i:nth-child(1) {
  width: 0.62em;
  height: 1em;
  left: 0;
  top: 0;
  background: #3ad1ff;
  clip-path: polygon(0 0, 100% 16%, 58% 100%, 0 80%);
}

.kmark i:nth-child(2) {
  width: 0.58em;
  height: 1em;
  left: 0.38em;
  top: 0.04em;
  background: #ffc801;
  clip-path: polygon(30% 0, 100% 0, 70% 100%, 0 100%);
}

.kmark i:nth-child(3) {
  width: 0.55em;
  height: 0.92em;
  left: 0.72em;
  top: 0.18em;
  background: #fb1e15;
  clip-path: polygon(40% 0, 100% 14%, 100% 100%, 0 76%);
}

.sr {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  border: 0;
}

@media (max-width: 720px) {
  .poster-page {
    margin: -24px -18px -40px;
    height: calc(100dvh - 112px);
  }
}

@media (hover: hover) and (pointer: fine) {
  .poster-page {
    height: 100dvh;
  }
}
</style>
