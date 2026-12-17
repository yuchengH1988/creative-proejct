<template>
  <section class="poster">
    <h1 class="sr-only">{{ title }}</h1>
    <button type="button" aria-label="重播海報動畫" @click="replay">
      <canvas ref="canvas" width="1416" height="2496" aria-label="People remember stories, not products" />
      <canvas ref="grain" width="1416" height="2496" aria-hidden="true" />
    </button>
  </section>
</template>

<script setup lang="ts">
const title = 'Brand Who Tell Stories Do Better'
useHead({ title })
const canvas = ref<HTMLCanvasElement>()
const grain = ref<HTMLCanvasElement>()
let frame = 0
let ready = false

// Word bounds in the original 236 × 416 composition, before the upward slant.
const words = [
  { text: 'brand', x: 36, y: 67, width: 158, height: 53 },
  { text: 'who', x: 36, y: 121, width: 124, height: 41 },
  { text: 'tell', x: 63, y: 164, width: 87, height: 38 },
  { text: 'stories', x: 19, y: 209, width: 190, height: 44 },
  { text: 'do', x: 82, y: 253, width: 66, height: 29 },
  { text: 'better', x: 38, y: 287, width: 157, height: 39 },
]

const layers = [
  { depth: 0, color: '#ffebbf' },
  { depth: 5, color: '#ff920c' },
  { depth: 10, color: '#fa362e' },
  { depth: 15, color: '#ef3980' },
  { depth: 21, color: '#103797' },
]

function drawWord(ctx: CanvasRenderingContext2D, word: typeof words[number]) {
  const metrics = ctx.measureText(word.text)
  const width = metrics.actualBoundingBoxLeft + metrics.actualBoundingBoxRight
  const height = metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent
  ctx.save()
  ctx.transform(1, -0.055, 0.18, 1, word.x - word.height * 0.09, word.y)
  ctx.scale(word.width / width, word.height / height)
  ctx.fillText(word.text, metrics.actualBoundingBoxLeft, metrics.actualBoundingBoxAscent)
  ctx.restore()
}

function addGrain(ctx: CanvasRenderingContext2D) {
  const paper = document.createElement('canvas')
  paper.width = 256
  paper.height = 256
  const texture = paper.getContext('2d')!
  const pixels = texture.createImageData(256, 256)
  for (let i = 0; i < pixels.data.length; i += 4) {
    const gray = Math.random() * 255
    pixels.data.set([gray, gray, gray, 255], i)
  }
  texture.putImageData(pixels, 0, 0)
  ctx.setTransform(2, 0, 0, 2, 0, 0)
  ctx.globalAlpha = 0.24
  ctx.fillStyle = ctx.createPattern(paper, 'repeat')!
  ctx.fillRect(0, 0, ctx.canvas.width / 2, ctx.canvas.height / 2)
}

function replay() {
  const ctx = canvas.value?.getContext('2d')
  if (!ready || !ctx) return
  cancelAnimationFrame(frame)
  ctx.setTransform(6, 0, 0, 6, 0, 0)
  ctx.clearRect(0, 0, 236, 416)
  ctx.font = '200px Agbalumo'
  ctx.letterSpacing = '-6px'
  ctx.textAlign = 'left'
  ctx.fillStyle = layers[0]!.color
  for (const word of words) drawWord(ctx, word)

  ctx.save()
  ctx.font = '500 3.5px Arial'
  ctx.letterSpacing = '1.8px'
  ctx.textAlign = 'center'
  ctx.fillText('PEOPLE REMEMBER STORIES', 118, 362)
  ctx.fillText('NOT PRODUCTS', 118, 369)
  ctx.restore()

  // Add only new slices behind the existing ink, even when a frame is skipped.
  ctx.globalCompositeOperation = 'destination-over'
  const start = performance.now() + 400
  const stepDuration = 480
  let offset = 0
  let index = 1
  const advance = (now: number) => {
    while (index < layers.length) {
      const progress = (now - start) / stepDuration - (index - 1)
      if (progress <= 0) break
      const layer = layers[index]!
      const previous = layers[index - 1]!.depth
      const ease = (1 - Math.cos(Math.PI * Math.min(progress, 1))) / 2
      const depth = previous + (layer.depth - previous) * ease
      ctx.fillStyle = layer.color
      while (offset + 0.5 <= depth) {
        offset += 0.5
        ctx.setTransform(6, 0, 0, 6, offset * 6, offset * 6 * 1.12)
        for (const word of words) drawWord(ctx, word)
      }
      if (progress < 1) break
      index++
    }
    if (index < layers.length) frame = requestAnimationFrame(advance)
  }
  frame = requestAnimationFrame(advance)
}

onMounted(async () => {
  await document.fonts.load('200px Agbalumo')
  const texture = grain.value?.getContext('2d')
  if (!texture) return
  addGrain(texture)
  ready = true
  replay()
})

onBeforeUnmount(() => cancelAnimationFrame(frame))
</script>

<style scoped>
@font-face {
  font-family: Agbalumo;
  src: url('/fonts/agbalumo/files/agbalumo-latin-400-normal.woff2') format('woff2');
}

.poster {
  position: fixed;
  inset: 0;
  display: grid;
  place-items: center;
  background: #101412;
}

button {
  width: 100%;
  height: 100%;
  display: grid;
  place-items: center;
  cursor: pointer;
  touch-action: manipulation;
}

canvas {
  grid-area: 1 / 1;
  background: #098452;
  width: min(100vw, 100dvh * 236 / 416);
  height: auto;
}

canvas + canvas {
  background: transparent;
  mix-blend-mode: soft-light;
}
</style>
