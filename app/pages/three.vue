<template>
  <section class="page">
    <header>
      <h1>three.js Playground</h1>
      <p>簡單的 3D 場景，直接換幾何體或材質開始練習。</p>
    </header>

    <ClientOnly>
      <div ref="canvasHost" class="canvas-host"></div>
    </ClientOnly>

    <div class="note">
      <p>如果要加互動，可以在這裡掛滑鼠事件或改成 OrbitControls。</p>
    </div>
  </section>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";

const canvasHost = ref<HTMLDivElement | null>(null);
let animationId = 0;
let cleanup: (() => void) | null = null;

onMounted(async () => {
  if (!canvasHost.value) return;
  const THREE = await import("three");

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x05050a);

  const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 100);
  camera.position.set(0, 0, 3.2);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(window.devicePixelRatio || 1);
  canvasHost.value.appendChild(renderer.domElement);

  const geometry = new THREE.TorusKnotGeometry(0.9, 0.3, 160, 20);
  const material = new THREE.MeshStandardMaterial({
    color: 0x4ad9cc,
    roughness: 0.25,
    metalness: 0.6,
  });
  const mesh = new THREE.Mesh(geometry, material);
  scene.add(mesh);

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.2);
  keyLight.position.set(2.5, 2, 3);
  scene.add(keyLight);

  const fillLight = new THREE.PointLight(0xff94b0, 0.6, 10);
  fillLight.position.set(-2, -1, 2);
  scene.add(fillLight);

  const ambient = new THREE.AmbientLight(0x334155, 0.6);
  scene.add(ambient);

  const resize = () => {
    if (!canvasHost.value) return;
    const width = canvasHost.value.clientWidth;
    const height = canvasHost.value.clientHeight;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };

  const render = () => {
    mesh.rotation.x += 0.006;
    mesh.rotation.y += 0.01;
    renderer.render(scene, camera);
    animationId = requestAnimationFrame(render);
  };

  resize();
  render();

  window.addEventListener("resize", resize);

  cleanup = () => {
    window.removeEventListener("resize", resize);
    cancelAnimationFrame(animationId);
    geometry.dispose();
    material.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  };
});

onBeforeUnmount(() => {
  if (cleanup) cleanup();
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

.canvas-host {
  width: 100%;
  min-height: 420px;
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
</style>
