<template>
  <section class="hero">
    <div class="hero-text">
      <p class="eyebrow">Nuxt playground</p>
      <h1>Sketch labs for p5.js and three.js</h1>
      <p class="lead">
        每個 page 都是獨立的小舞台，適合練習 OpenProcessing 風格的 p5.js，或是 3D 的 three.js。
      </p>
      <div class="actions">
        <NuxtLink class="cta" to="/p5">進入 p5.js</NuxtLink>
        <NuxtLink class="ghost" to="/three">進入 three.js</NuxtLink>
        <NuxtLink class="ghost" to="/konbini">Konbini 海報</NuxtLink>
      </div>
    </div>
    <div class="hero-panel">
      <div class="panel-card">
        <p class="panel-title">Quick tips</p>
        <ul>
          <li>p5.js page 使用 global mode，像 OpenProcessing 一樣寫。</li>
          <li>three.js page 已經有基礎場景，可直接換模型。</li>
          <li>Konbini 頁用 three.js 等角長方柱拼回原海報。</li>
        </ul>
      </div>
    </div>
  </section>
</template>

<style scoped>
.hero {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 32px;
  align-items: center;
}

.eyebrow {
  font-size: 0.85rem;
  letter-spacing: 0.3em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.6);
  margin: 0 0 12px;
}

h1 {
  font-size: clamp(2rem, 3vw, 3rem);
  margin: 0 0 16px;
}

.lead {
  font-size: 1.05rem;
  line-height: 1.6;
  color: rgba(255, 255, 255, 0.75);
}

.actions {
  display: flex;
  gap: 12px;
  margin-top: 24px;
  flex-wrap: wrap;
}

.cta,
.ghost {
  text-decoration: none;
  padding: 10px 18px;
  border-radius: 999px;
  font-weight: 600;
}

.cta {
  background: #f0f0ff;
  color: #101014;
}

.ghost {
  border: 1px solid rgba(255, 255, 255, 0.3);
  color: #f0f0ff;
}

.hero-panel {
  display: flex;
  justify-content: center;
}

.panel-card {
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 16px;
  padding: 20px;
  background: linear-gradient(140deg, rgba(255, 255, 255, 0.06), rgba(255, 255, 255, 0));
}

.panel-title {
  font-weight: 600;
  margin: 0 0 12px;
}

ul {
  margin: 0;
  padding-left: 18px;
  color: rgba(255, 255, 255, 0.7);
  line-height: 1.6;
}
</style>
