<template>
  <section class="poster">
    <h1 class="sr-only">{{ title }}</h1>
    <button
      type="button"
      aria-label="輕點重播海報動畫，滑動讓文字浮起"
      @pointerdown="pressStart"
      @pointermove="track"
      @pointerleave="release"
      @pointerup="release"
      @pointercancel="release"
      @click="replay"
    >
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

const motion = words.map(() => ({ lift: 0, tilt: 0 }))
let pointer: { x: number, y: number } | null = null
let press: { x: number, y: number } | null = null
let dragged = false
let started = 0
let lastTick = -1
let lastTime = 0

function schedule() {
  if (ready && !frame) frame = requestAnimationFrame(render)
}

function track(event: PointerEvent) {
  if (!event.isPrimary || !canvas.value) return
  if (press && Math.hypot(event.clientX - press.x, event.clientY - press.y) > 8) {
    dragged = true
  }
  const rect = canvas.value.getBoundingClientRect()
  pointer = {
    x: (event.clientX - rect.left) * 236 / rect.width,
    y: (event.clientY - rect.top) * 416 / rect.height,
  }
  schedule()
}

function pressStart(event: PointerEvent) {
  if (!event.isPrimary) return
  press = { x: event.clientX, y: event.clientY }
  dragged = false
  const button = event.currentTarget as HTMLElement
  button.setPointerCapture(event.pointerId)
  track(event)
}

function release(event: PointerEvent) {
  if (!event.isPrimary) return
  press = null
  if (event.pointerType !== 'mouse' || event.type !== 'pointerup') {
    pointer = null
    schedule()
  }
}

function replay(event?: MouseEvent) {
  if (event?.detail && dragged) return
  pointer = null
  started = performance.now()
  lastTick = -1
  for (const state of motion) {
    state.lift = 0
    state.tilt = 0
  }
  schedule()
}

function followPointer(elapsed: number) {
  const blend = 1 - Math.exp(-Math.min(elapsed, 40) / 70)
  let moving = false
  words.forEach((word, i) => {
    const state = motion[i]!
    const dx = pointer ? pointer.x - word.x - word.width / 2 : 0
    const dy = pointer ? pointer.y - word.y - word.height / 2 : 0
    const distance = Math.hypot(dx / (word.width / 2 + 32), dy / 74)
    const lift = pointer ? Math.max(0, 1 - distance * distance) ** 2 : 0
    const tilt = lift * dx / 42
    state.lift += (lift - state.lift) * blend
    state.tilt += (tilt - state.tilt) * blend
    if (Math.abs(lift - state.lift) + Math.abs(tilt - state.tilt) > 0.002) {
      moving = true
    } else {
      state.lift = lift
      state.tilt = tilt
    }
  })
  return moving
}

function drawSlice(ctx: CanvasRenderingContext2D, i: number, time: number, depth: number) {
  const word = words[i]!
  const { lift, tilt } = motion[i]!
  // Delay the deeper colours so they trail each word into place.
  const age = time - 0.17 - i * 0.2 - depth * 0.007
  if (age < 0) return
  const entry = Math.max(0, 1 - age / 0.34) ** 3
  const impact = Math.max(0, age - 0.29)
  const bounce = Math.sin(impact * 23) * Math.max(0, 1 - impact / 0.5) ** 3
  const wave = Math.min(1, Math.max(0, (time - 1.55 - i * 0.045) / 0.34))
  const direction = i % 2 ? 1 : -1
  const centerX = word.x + word.width / 2
  const centerY = word.y + word.height / 2
  const x = direction * entry * 245 + tilt * 10 + depth * (1 - tilt * 1.3)
  const y = -entry * 62 - 4 * Math.sin(wave * Math.PI) - lift * 9 + depth * (1.12 + lift * 0.42)
  ctx.save()
  ctx.translate(centerX + x, centerY + y)
  ctx.rotate(direction * entry * 0.35 + tilt * 0.12)
  ctx.scale(1 + bounce * 0.09, 1 - bounce * 0.24)
  ctx.translate(-centerX, -centerY)
  drawWord(ctx, word)
  ctx.restore()
}

function render(now: number) {
  frame = 0
  const ctx = canvas.value?.getContext('2d')
  if (!ctx) return
  const moving = followPointer(now - lastTime)
  lastTime = now
  // Quantize only the entrance. Pointer movement stays responsive.
  const tick = Math.min(26, Math.floor(Math.max(0, now - started) * 12 / 1000))
  if (tick < 26 || moving) schedule()
  if (tick === lastTick && !moving && frame) return
  lastTick = tick
  const time = tick / 12
  ctx.setTransform(6, 0, 0, 6, 0, 0)
  ctx.clearRect(0, 0, 236, 416)
  ctx.font = '200px Agbalumo'
  ctx.letterSpacing = '-6px'
  for (let i = layers.length - 1; i >= 0; i--) {
    const layer = layers[i]!
    ctx.fillStyle = layer.color
    const previous = layers[i - 1]?.depth ?? -0.5
    for (let depth = layer.depth; depth > previous; depth -= 0.5) {
      for (let row = 0; row < words.length; row++) drawSlice(ctx, row, time, depth)
    }
  }

  ctx.save()
  ctx.globalAlpha = Math.min(1, Math.max(0, (time - 1.8) / 0.35))
  ctx.font = '500 3.5px Arial'
  ctx.letterSpacing = '1.8px'
  ctx.textAlign = 'center'
  ctx.fillText('PEOPLE REMEMBER STORIES', 118, 362)
  ctx.fillText('NOT PRODUCTS', 118, 369)
  ctx.restore()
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
  touch-action: none;
  user-select: none;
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
