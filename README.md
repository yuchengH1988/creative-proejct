# Creative Lab

基於 Nuxt 的創意程式練習場。每個 page 都是獨立小舞台，適合練習 OpenProcessing 風格的 p5.js，或是基礎的 three.js 3D 場景。

## 技術棧

- **Nuxt 4** + Vue 3（檔案式路由）
- **p5.js** — 2D 草圖（global / instance mode）
- **three.js** — 3D 場景
- **Tailwind CSS** — 已掛模組，頁面多半仍用 scoped CSS
- **gsap / swiper** — 已安裝，尚未使用（可留給之後的 sketch）

## 頁面

| 路徑 | 說明 |
|------|------|
| `/` | 首頁，導向各練習頁 |
| `/p5` | p5.js Playground（global mode，寫法接近 OpenProcessing） |
| `/p52` | p5.js Image Bands（圖片等寬切片 + y 位移 + noise；導覽列未連結，直接開 `/p52`） |
| `/three` | three.js Playground（旋轉 TorusKnot + 燈光） |

導覽列在 `app/app.vue`，目前連到 `/p5` 與 `/three`。

## 專案結構

```
creative-project/
├── app/
│   ├── app.vue                 # 外殼：header + <NuxtPage />
│   ├── assets/css/tailwind.css
│   └── pages/                  # 各 sketch 頁
├── public/
│   └── images/6.jpg            # /p52 使用的圖片
├── nuxt.config.ts
├── p5-global.d.ts              # global mode 的 p5 型別宣告
└── package.json
```

## 開發慣例

- Canvas / WebGL 一律包在 `<ClientOnly>`，並在 `onMounted` 動態 `import("p5")` / `import("three")`，避免 SSR 問題。
- 離開頁面時清理：`p5Instance.remove()`、取消 `requestAnimationFrame`、dispose Three 資源。
- 新增練習：在 `app/pages/` 加一個 `.vue`，需要的話再把連結加進 `app/app.vue` 或首頁。

## 開始使用

```bash
npm install
npm run dev
```

開發伺服器預設：`http://localhost:3000`

其他指令：

```bash
npm run build      # 正式建置
npm run generate   # 靜態匯出
npm run preview    # 預覽正式建置
```

## 快速改 sketch

- **p5（global）**：改 `app/pages/p5.vue` 裡掛在 `window` 的 `setup()` / `draw()`，不必加 `p.`。
- **p5（instance）**：改 `app/pages/p52.vue` 裡 `new P5((p) => { ... })`；圖片路徑為 `public/images/6.jpg`。
- **three.js**：改 `app/pages/three.vue` 的幾何體、材質或燈光；互動可再掛滑鼠事件或 OrbitControls。
