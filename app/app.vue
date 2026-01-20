<template>
  <div class="app-shell">
    <header class="app-header">
      <NuxtLink class="brand" to="/">Creative Lab</NuxtLink>
      <nav class="nav">
        <NuxtLink to="/p5">p5.js Playground</NuxtLink>
        <NuxtLink to="/three">three.js Playground</NuxtLink>
      </nav>
    </header>
    <main class="app-main">
      <NuxtPage />
    </main>
  </div>
</template>

<style scoped>
:global(body) {
  margin: 0;
  font-family: "Helvetica Neue", Arial, sans-serif;
  background: #0b0b0f;
  color: #f5f5f5;
}

.app-shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.app-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 28px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  background: rgba(8, 8, 12, 0.9);
  backdrop-filter: blur(8px);
  position: sticky;
  top: 0;
  z-index: 10;
}

.brand {
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #fefefe;
  text-decoration: none;
}

.nav {
  display: flex;
  gap: 18px;
  font-size: 0.95rem;
}

.nav :deep(a) {
  color: #c8c8d0;
  text-decoration: none;
  padding-bottom: 2px;
  border-bottom: 1px solid transparent;
  transition: color 0.2s ease, border-color 0.2s ease;
}

.nav :deep(a.router-link-active) {
  color: #ffffff;
  border-color: #ffffff;
}

.app-main {
  flex: 1;
  padding: 32px 28px 48px;
}

@media (max-width: 720px) {
  .app-header {
    flex-direction: column;
    gap: 12px;
  }

  .app-main {
    padding: 24px 18px 40px;
  }
}
</style>
