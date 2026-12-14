import type { Material, Mesh, Object3D, Texture } from "three";
import { blocks } from "./blocks";
import { copy } from "./copy";
import { BLACK, WHITE } from "./colors";
import { resolveColor, subscribePalette } from "./palettes";
import { SPELL_PERIODS, canvasFont, drawFace, loveFrame, motionOf, renderFace } from "./paint";
import type { Block, Face } from "./types";

export async function mountKonbiniScene(
  el: HTMLElement,
  overlays: { love: HTMLElement | null; grain: HTMLElement | null },
) {
  const THREE = await import("three");
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(resolveColor("BG"));

  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 80);
  camera.position.set(-16, 16, 16);
  camera.lookAt(0, 0, 0);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  el.appendChild(renderer.domElement);

  const root = new THREE.Group();
  root.name = "poster";
  scene.add(root);

  const textures: Texture[] = [];
  const materials: Material[] = [];
  const meshes: Mesh[] = [];
  const plates: { canvas: HTMLCanvasElement; texture: Texture; face: Face; period: number }[] = [];
  const lives: { canvas: HTMLCanvasElement; texture: Texture; face: Face; period: number }[] = [];

  const materialFrom = (face: Face | undefined, uw: number, vh: number, fallback: string, turn = 0) => {
    const source = face ?? { bg: fallback };
    const motion = motionOf(face);
    const period = motion === "spell" ? SPELL_PERIODS[Math.floor(Math.random() * SPELL_PERIODS.length)]! : SPELL_PERIODS[0];
    const canvas = drawFace(source, face ? uw : 1, face ? vh : 1, 0, period);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.flipY = true;
    if (turn) {
      texture.center.set(0.5, 0.5);
      texture.rotation = turn;
    }
    texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
    texture.needsUpdate = true;
    textures.push(texture);
    plates.push({ canvas, texture, face: source, period });
    if (motion !== "still" && face) lives.push({ canvas, texture, face, period });
    const material = new THREE.MeshBasicMaterial({ map: texture, side: THREE.DoubleSide });
    materials.push(material);
    return material;
  };

  const solidFace = (face: Face | undefined, fallback: string) => materialFrom(face ? { bg: face.bg } : undefined, 1, 1, fallback);
  const clearMat = new THREE.MeshBasicMaterial({
    transparent: true,
    opacity: 0,
    depthWrite: false,
    colorWrite: false,
  });
  materials.push(clearMat);
  const wall = (face: Face | undefined) => (face?.hidden ? clearMat : solidFace(face, "BG"));

  // Poster measures 30° down-right. Camera sits on -X so +Z is that axis.
  // Stored x/z are the old +X-camera corners; flip them so the near face stays near.
  const nearX = (block: Block) => -(block.x + block.w);
  const nearZ = (block: Block) => -(block.z + block.d);

  const addTextPlane = (block: Block, side: "px" | "pz", face: Face) => {
    const wide = side === "px" ? block.d : block.w;
    const tall = block.h;
    const geometry = new THREE.PlaneGeometry(wide, tall);
    const mesh = new THREE.Mesh(geometry, materialFrom(face, wide, tall, face.bg));
    mesh.name = `${block.id}-${side}`;
    if (block.frontOnly) {
      // The stack keeps its full width behind the blue block.
      mesh.renderOrder = -1;
      mesh.material.depthWrite = false;
    }
    const x0 = nearX(block);
    const z0 = nearZ(block);
    if (side === "px") {
      mesh.rotation.y = -Math.PI / 2;
      mesh.position.set(x0 - (block.frontOnly ? 0 : 0.03), block.y + block.h / 2, z0 + block.d / 2);
    } else {
      mesh.position.set(x0 + block.w / 2, block.y + block.h / 2, z0 + block.d + 0.04);
    }
    root.add(mesh);
    meshes.push(mesh);
  };

  const addTopPlane = (block: Block, face: Face, lift = 0.045) => {
    const geometry = new THREE.PlaneGeometry(block.d, block.w);
    const mesh = new THREE.Mesh(geometry, materialFrom(face, block.d, block.w, face.bg));
    mesh.name = `${block.id}-py`;
    mesh.rotation.order = "YXZ";
    mesh.rotation.set(-Math.PI / 2, Math.PI / 2, 0);
    mesh.scale.set(-1, -1, 1);
    const x0 = nearX(block);
    const z0 = nearZ(block);
    mesh.position.set(x0 + block.w / 2, block.y + block.h + lift, z0 + block.d / 2);
    root.add(mesh);
    meshes.push(mesh);
    return mesh;
  };

  for (const block of blocks) {
    if (block.frontOnly) {
      if (block.px) addTextPlane(block, "px", block.px);
      continue;
    }
    if (block.topOnly) {
      if (!block.py) continue;
      const mesh = addTopPlane(block, block.py, 0.012);
      if (block.id === "plat-a") {
        // Paint the landing behind the blocks wherever their projections overlap.
        mesh.renderOrder = -2;
        mesh.material.depthWrite = false;
      }
      continue;
    }
    const geometry = new THREE.BoxGeometry(block.w, block.h, block.d);
    // Map the arrow and the date onto the box so the two textures share an edge.
    // The top UVs turn to keep the date's reading direction.
    const arrowFace = block.px?.arrow ? block.px : undefined;
    const dateFace = arrowFace ? block.py : undefined;
    const mesh = new THREE.Mesh(geometry, [
      materialFrom(undefined, 1, 1, "BG"),
      arrowFace ? materialFrom(arrowFace, block.d, block.h, "BG") : wall(block.px),
      dateFace ? materialFrom(dateFace, block.d, block.w, "BG", -Math.PI / 2) : wall(block.py),
      materialFrom(undefined, 1, 1, "BG"),
      wall(block.pz),
      materialFrom(undefined, 1, 1, "BG"),
    ]);
    mesh.name = block.id;
    mesh.position.set(nearX(block) + block.w / 2, block.y + block.h / 2, nearZ(block) + block.d / 2);
    root.add(mesh);
    meshes.push(mesh);
    if (!arrowFace && block.px && (block.px.text || block.px.lines)) addTextPlane(block, "px", block.px);
    if (block.pz && (block.pz.text || block.pz.lines || block.pz.arrow)) addTextPlane(block, "pz", block.pz);
    if (!dateFace && block.py && (block.py.text || block.py.lines || block.py.arrow)) addTopPlane(block, block.py);
  }

  // One strip along the white band: the −X face from its left end to the corner,
  // then the +Z face from that corner to the right end. Both planes show slices of
  // the same canvas, so a glyph is cut at the fold and the two halves meet.
  const ribbonPx = 72;
  const ribbonLeft = 8.2;
  const ribbonRight = 7.6;
  const ribbonHeight = 2.5;
  // Both planes stop on the shared fold edge. A past-the-corner overlap drew the white spike.
  const foldOverlap = 0;
  const leftPx = Math.round(ribbonLeft * ribbonPx);
  const rightPx = Math.round(ribbonRight * ribbonPx);
  const ribbonCanvas = document.createElement("canvas");
  ribbonCanvas.width = leftPx + rightPx;
  ribbonCanvas.height = Math.round(ribbonHeight * ribbonPx);
  const ribbonPhrase = copy.marquee;
  const drawRibbon = (time: number) => {
    const ctx = ribbonCanvas.getContext("2d");
    if (!ctx) return;
    const w = ribbonCanvas.width;
    const h = ribbonCanvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = WHITE;
    ctx.fillRect(0, 0, w, h);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, w, h);
    ctx.clip();
    ctx.fillStyle = BLACK;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.font = canvasFont(h * 0.74);
    const phraseW = ctx.measureText(ribbonPhrase).width;
    const gap = Math.max(ctx.measureText("      ").width, 1);
    const loop = phraseW + gap;
    const shift = (time * h * 0.55) % loop;
    const baseline = h * 0.54;
    for (let x = shift - loop; x < w; x += loop) ctx.fillText(ribbonPhrase, x, baseline);
    ctx.restore();
  };
  drawRibbon(0);
  const ribbonTexture = new THREE.CanvasTexture(ribbonCanvas);
  ribbonTexture.colorSpace = THREE.SRGBColorSpace;
  ribbonTexture.flipY = true;
  ribbonTexture.wrapS = THREE.ClampToEdgeWrapping;
  ribbonTexture.wrapT = THREE.ClampToEdgeWrapping;
  ribbonTexture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  ribbonTexture.needsUpdate = true;
  textures.push(ribbonTexture);
  const ribbonMaps: Texture[] = [];
  const ribbonMaterial = (offsetPx: number, spanPx: number) => {
    const map = ribbonTexture.clone();
    map.offset.set(offsetPx / ribbonCanvas.width, 0);
    map.repeat.set(spanPx / ribbonCanvas.width, 1);
    map.needsUpdate = true;
    ribbonMaps.push(map);
    textures.push(map);
    const material = new THREE.MeshBasicMaterial({
      map,
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    materials.push(material);
    return material;
  };
  const addRibbonPlane = (
    name: string,
    geometry: Mesh["geometry"],
    material: Material,
    x: number,
    y: number,
    z: number,
    rotY = 0,
  ) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = name;
    if (rotY) mesh.rotation.y = rotY;
    mesh.position.set(x, y, z);
    root.add(mesh);
    meshes.push(mesh);
  };
  const leftSpan = leftPx * (ribbonLeft + foldOverlap) / ribbonLeft;
  const rightExtra = rightPx * foldOverlap / ribbonRight;
  addRibbonPlane(
    "band-kon-px",
    new THREE.PlaneGeometry(ribbonLeft + foldOverlap, ribbonHeight),
    ribbonMaterial(0, leftSpan),
    0,
    ribbonHeight / 2,
    (-ribbonLeft + foldOverlap) / 2,
    -Math.PI / 2,
  );
  addRibbonPlane(
    "band-stage-pz",
    new THREE.PlaneGeometry(ribbonRight + foldOverlap, ribbonHeight),
    ribbonMaterial(leftPx - rightExtra, rightPx + rightExtra),
    (ribbonRight - foldOverlap) / 2,
    ribbonHeight / 2,
    0,
  );

  const bounds = new THREE.Box3().setFromObject(root);
  const center = bounds.getCenter(new THREE.Vector3());
  root.position.sub(center);
  root.position.y += 0.35;

  // Fit the projected meshes so empty corners of the full scene box don't
  // shrink the poster. The animation updates textures, so these bounds stay fixed.
  root.updateWorldMatrix(true, true);
  camera.updateMatrixWorld();
  const viewBounds = new THREE.Box3();
  const corner = new THREE.Vector3();
  for (const mesh of meshes) {
    mesh.geometry.computeBoundingBox();
    const { min, max } = mesh.geometry.boundingBox!;
    for (const x of [min.x, max.x]) {
      for (const y of [min.y, max.y]) {
        for (const z of [min.z, max.z]) {
          corner.set(x, y, z).applyMatrix4(mesh.matrixWorld).applyMatrix4(camera.matrixWorldInverse);
          viewBounds.expandByPoint(corner);
        }
      }
    }
  }
  const viewCenter = viewBounds.getCenter(new THREE.Vector3());
  const viewSize = viewBounds.getSize(new THREE.Vector3());
  const heightFill = 0.86;
  const widthFill = 0.94;

  const render = () => {
    const width = el.clientWidth;
    const height = el.clientHeight;
    if (width < 2 || height < 2) return;
    const aspect = width / height;
    const half = Math.max(viewSize.y / (2 * heightFill), viewSize.x / (2 * aspect * widthFill));
    const ox = viewCenter.x;
    const oy = viewCenter.y - half * 0.07;
    camera.left = -half * aspect + ox;
    camera.right = half * aspect + ox;
    camera.top = half + oy;
    camera.bottom = -half + oy;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    renderer.render(scene, camera);
  };

  const paintLove = (time: number) => {
    const nodes = overlays.love?.querySelectorAll("span");
    nodes?.forEach((node, index) => {
      const { progress, dir } = loveFrame(index, time);
      const clip =
        dir === "ltr"
          ? `inset(0 ${(1 - progress) * 100}% 0 0)`
          : dir === "ttb"
            ? `inset(0 0 ${(1 - progress) * 100}% 0)`
            : `inset(${(1 - progress) * 100}% 0 0 0)`;
      node.style.clipPath = clip;
    });
    if (overlays.grain) {
      overlays.grain.style.backgroundPosition = `${(time * 24) % 180}px ${(time * 13) % 180}px`;
    }
  };

  const observer = new ResizeObserver(render);
  observer.observe(el);
  const clock = new THREE.Clock();
  const repaintPlate = (plate: (typeof plates)[number], time: number) => {
    const ctx = plate.canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, plate.canvas.width, plate.canvas.height);
    renderFace(ctx, plate.face, plate.canvas.width, plate.canvas.height, time, plate.period);
    plate.texture.needsUpdate = true;
  };
  const unsubscribePalette = subscribePalette(() => {
    scene.background = new THREE.Color(resolveColor("BG"));
    const time = clock.getElapsedTime();
    for (const plate of plates) repaintPlate(plate, time);
  });
  let frame = 0;
  const tick = () => {
    const time = clock.getElapsedTime();
    drawRibbon(time);
    for (const map of ribbonMaps) map.needsUpdate = true;
    for (const live of lives) {
      const ctx = live.canvas.getContext("2d");
      if (!ctx) continue;
      ctx.clearRect(0, 0, live.canvas.width, live.canvas.height);
      renderFace(ctx, live.face, live.canvas.width, live.canvas.height, time, live.period);
      live.texture.needsUpdate = true;
    }
    paintLove(time);
    render();
    frame = requestAnimationFrame(tick);
  };
  tick();

  return () => {
    unsubscribePalette();
    cancelAnimationFrame(frame);
    observer.disconnect();
    meshes.forEach((mesh) => mesh.geometry.dispose());
    materials.forEach((material) => material.dispose());
    textures.forEach((texture) => texture.dispose());
    renderer.dispose();
    renderer.domElement.remove();
    scene.traverse((obj: Object3D) => {
      const mesh = obj as Mesh;
      if (mesh.geometry) mesh.geometry.dispose();
    });
  };
}
