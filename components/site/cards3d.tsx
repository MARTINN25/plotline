"use client";

/* The signature of How it works: real-looking task cards in 3D on a tilted tabletop. A deck deals
   them onto the backlog as the stage scrolls in; then they get sorted, planned into Cycle 24 and
   flipped over to Done. One fixed canvas above the page, pointer-events off, hidden elsewhere. */
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { PEOPLE } from "@/lib/data";
import { N, PLAN, SHIP, STORY, StoryCard, clamp, planP, readStory, shipP, smooth, sortP } from "./story";

const RATIO = 0.36;          // card height / width
const DEPTH = 0.05;          // card thickness / width
const FOV = 32, CAMZ = 30;

// colours are read from the page tokens so the canvas follows the design system
const css = (v: string, fb: string) => (typeof document === "undefined" ? fb : getComputedStyle(document.documentElement).getPropertyValue(v).trim() || fb);

const PRI: Record<string, number> = { urgent: 3, high: 3, medium: 2, low: 1 };

function faceTexture(c: StoryCard, done: boolean, dark: boolean, font: string) {
  const W = 640, H = Math.round(W * RATIO);
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const x = cv.getContext("2d")!;
  const ink = dark ? css("--color-on-ember", "#FFFCF9") : css("--ink", "#23211E");
  const faint = dark ? "rgba(255,252,249,.72)" : css("--faint", "#9A948A");
  const ember = css("--color-ember", "#E8572A"), green = css("--color-done", "#2F8F5B");
  const P = 34;
  // priority bars
  const lvl = PRI[c.p];
  for (let i = 0; i < 3; i++) {
    x.fillStyle = i < lvl ? (dark ? ink : c.p === "urgent" ? ember : c.p === "high" ? ember : css("--color-amber", "#D9962B")) : (dark ? "rgba(255,255,255,.35)" : css("--soft", "#ECE8DF"));
    const bh = 8 + i * 6; x.beginPath(); x.roundRect(P + i * 9, 46 - bh, 6, bh, 2); x.fill();
  }
  x.font = `500 21px ${font}`; x.fillStyle = faint; x.textBaseline = "alphabetic";
  x.fillText(c.id, P + 36, 46);
  // title
  x.font = `600 33px ${font}`; x.fillStyle = done ? faint : ink;
  x.fillText(c.title, P, 104);
  if (done) { const w = x.measureText(c.title).width; x.fillStyle = faint; x.fillRect(P, 92, w, 3); }
  // tag pill
  x.font = `500 20px ${font}`;
  const tag = done ? "Shipped" : c.tag, tw = x.measureText(tag).width + 24;
  x.fillStyle = done ? css("--color-done-soft", "#EEF6F0") : dark ? "rgba(255,255,255,.18)" : css("--sunk", "#FAF8F4");
  x.beginPath(); x.roundRect(P, 150, tw, 38, 8); x.fill();
  x.fillStyle = done ? green : dark ? ink : css("--muted", "#6E6A63"); x.fillText(tag, P + 12, 176);
  // owner avatar, or the check once shipped
  const cx = W - 70, cy = 66;
  if (done) {
    x.fillStyle = green; x.beginPath(); x.arc(cx, cy, 30, 0, Math.PI * 2); x.fill();
    x.strokeStyle = "#fff"; x.lineWidth = 6; x.lineCap = "round"; x.lineJoin = "round";
    x.beginPath(); x.moveTo(cx - 12, cy + 1); x.lineTo(cx - 3, cy + 10); x.lineTo(cx + 14, cy - 9); x.stroke();
  } else {
    const p = PEOPLE.find(q => q.id === c.who)!;
    x.fillStyle = p.color; x.beginPath(); x.arc(cx, cy, 30, 0, Math.PI * 2); x.fill();
    x.fillStyle = "#fff"; x.font = `600 22px ${font}`; x.textAlign = "center"; x.fillText(p.initials, cx, cy + 8); x.textAlign = "left";
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

function shadowTexture() {
  // an ellipse that fades to nothing well inside the canvas, so the plane's edge never shows
  const cv = document.createElement("canvas"); cv.width = 256; cv.height = 128;
  const x = cv.getContext("2d")!;
  x.setTransform(2, 0, 0, 1, 0, 0);
  const g = x.createRadialGradient(64, 64, 2, 64, 64, 58);
  g.addColorStop(0, "rgba(60,40,20,.5)"); g.addColorStop(.5, "rgba(60,40,20,.16)"); g.addColorStop(1, "rgba(60,40,20,0)");
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function Cards3D() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current; if (!el) return;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" }); }
    catch { document.documentElement.classList.add("no3d"); return; }
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const shot = document.documentElement.hasAttribute("data-shot");
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
    el.appendChild(renderer.domElement);
    renderer.domElement.setAttribute("aria-hidden", "true");

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.5;
    scene.add(new THREE.HemisphereLight(0xfff6ea, 0xd9c8b8, 1.35));
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    const sun = new THREE.DirectionalLight(0xfff1df, 2.3);
    sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, near: 1, far: 90 });
    sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; sun.shadow.radius = 6;
    scene.add(sun, sun.target);

    const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 200);
    camera.position.set(0, 0, CAMZ);

    const font = getComputedStyle(document.body).fontFamily;
    const paperC = new THREE.Color(css("--color-swatch-light", "#F4F2EC")).lerp(new THREE.Color("#ffffff"), 0.75);
    const trayC = new THREE.Color(css("--color-night", "#23211E")).multiplyScalar(0.62);
    const emberC = new THREE.Color(css("--color-ember", "#E8572A"));
    const geo = new RoundedBoxGeometry(1, RATIO, DEPTH, 4, 0.045);
    const face = new THREE.PlaneGeometry(1, RATIO);
    const shadowTex = shadowTexture();
    const shGeo = new THREE.PlaneGeometry(1.5, RATIO * 2.4);

    /* the tabletop: three trays lying on a tilted board, each with its own label */
    const board = new THREE.Group(); scene.add(board);
    const trayMat = new THREE.MeshStandardMaterial({ color: trayC, roughness: 0.9 });
    let trayKey = "";
    const trays = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.BufferGeometry(), trayMat); m.receiveShadow = true; board.add(m); return m; });
    // trays are rebuilt at their real size, so the corner radius stays a few pixels
    const sizeTrays = (w: number, l: number, d: number, rad: number) => {
      const key = `${w.toFixed(3)}:${l.toFixed(3)}`; if (key === trayKey) return; trayKey = key;
      const g = new RoundedBoxGeometry(w, l, d, 3, rad);
      trays.forEach(m => { m.geometry.dispose(); m.geometry = g; });
    };
    const LANES = [{ name: "Backlog", c: "#B9B2A6" }, { name: "Cycle 24", c: css("--color-amber", "#D9962B") }, { name: "Done", c: css("--color-done", "#2F8F5B") }];
    const labels = LANES.map(() => {
      const cv = document.createElement("canvas"); cv.width = 512; cv.height = 96;
      const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 96 / 512), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
      board.add(m); return { cv, tex, m, last: "" };
    });
    const drawLabel = (i: number, n: number, on: boolean) => {
      const L = labels[i], key = `${n}${on}`; if (L.last === key) return; L.last = key;
      const x = L.cv.getContext("2d")!; x.clearRect(0, 0, 512, 96);
      x.fillStyle = LANES[i].c; x.beginPath(); x.arc(30, 48, 13, 0, Math.PI * 2); x.fill();
      x.font = `600 38px ${font}`; x.fillStyle = css("--color-night-ink", "#ECEAE6"); x.textBaseline = "middle"; x.fillText(LANES[i].name, 58, 50);
      const w = x.measureText(LANES[i].name).width;
      x.font = `500 38px ${font}`; x.fillStyle = on ? css("--color-ember", "#E8572A") : css("--color-night-muted", "#A09B93"); x.fillText(String(n), 58 + w + 16, 50);
      L.tex.needsUpdate = true;
    };

    type Item = { g: THREE.Group; sh: THREE.Mesh; front: THREE.MeshStandardMaterial; back: THREE.MeshStandardMaterial; seed: number };
    const items: Item[] = [];
    const build = () => {
      STORY.forEach((c, i) => {
        const hot = c.p === "urgent";
        const body = new THREE.MeshPhysicalMaterial({ color: hot ? emberC : paperC, roughness: 0.62, clearcoat: 0.25, clearcoatRoughness: 0.6, sheen: 0.4, sheenColor: new THREE.Color("#fff3e6") });
        const g = new THREE.Group();
        const bodyMesh = new THREE.Mesh(geo, body); bodyMesh.castShadow = true; g.add(bodyMesh);
        const front = new THREE.MeshStandardMaterial({ map: faceTexture(c, false, hot, font), transparent: true, roughness: 0.7, depthWrite: false });
        const f = new THREE.Mesh(face, front); f.position.z = DEPTH / 2 + 0.002; g.add(f);
        const back = new THREE.MeshStandardMaterial({ map: faceTexture(c, true, false, font), transparent: true, roughness: 0.7, depthWrite: false });
        const bm = new THREE.Mesh(face, back); bm.position.z = -DEPTH / 2 - 0.002; bm.rotation.y = Math.PI; g.add(bm);
        if (hot) { const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.97, RATIO * 0.93), new THREE.MeshStandardMaterial({ color: paperC, roughness: 0.6 })); plate.position.z = -DEPTH / 2 - 0.001; plate.rotation.y = Math.PI; g.add(plate); }
        const sh = new THREE.Mesh(shGeo, new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.5 }));
        scene.add(sh); scene.add(g);
        items.push({ g, sh, front, back, seed: i * 1.37 + 0.4 });
      });
    };

    let W = 0, H = 0, wpp = 1, narrow = false;
    const resize = () => {
      W = el.clientWidth; H = el.clientHeight; narrow = W < 700;
      renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix();
      wpp = (2 * Math.tan((FOV * Math.PI) / 360) * CAMZ) / H;   // world units per CSS px at z = 0
    };
    const toWorld = (px: number, py: number) => [(px - W / 2) * wpp, -(py - H / 2) * wpp] as const;

    let raf = 0, visible = true;
    const dummy = new THREE.Object3D(); board.add(dummy);
    
    const frame = () => {
      raf = requestAnimationFrame(frame);
      const st = readStory(); if (!st) return;
      const show = st.live && st.stage.bottom > -80 && st.stage.top < st.vh + 40;
      if (show !== visible) { visible = show; el.style.opacity = show ? "1" : "0"; if (!show) renderer.clear(); }
      if (!show) return;
      const { t, g, stage } = st;

      // board placement, in px, then world
      const foot = narrow ? 40 : 72;
      const bw = stage.width, bh = stage.height - foot;
      const TILT = narrow ? 0.42 : 0.6;
      const gap = narrow ? 6 : 14, laneW = (bw * 0.9 - gap * 2) / 3;   // a little narrower: the near edge grows in perspective
      const laneCx = (i: number) => (i - 1) * (laneW + gap);
      const head = narrow ? 34 : 58;
      const cardW = Math.min(laneW - (narrow ? 8 : 22), 250), cardH = cardW * RATIO, thick = cardW * DEPTH;
      // the trays are as long as the longest list on them, so they shrink as the backlog empties
      const pS = STORY.map((_, i) => (i < PLAN ? planP(g, i) : 0)), qS = STORY.map((_, i) => (i < SHIP ? shipP(g, i) : 0));
      const longest = Math.max(N - pS.reduce((a, b) => a + b, 0), PLAN - qS.reduce((a, b) => a + b, 0), 2.4);
      const Lmax = bh / Math.cos(TILT) * 0.86;
      const L = Math.min(Lmax, head + longest * (cardH + (narrow ? 4 : 12)) + 18);
      sizeTrays(laneW * wpp, L * wpp, 10 * wpp, Math.min(12, laneW / 6) * wpp * 0.45);
      trays.forEach((m, i) => m.position.set(laneCx(i) * wpp, 0, -5 * wpp));
      // the near edge of the board sits on the cycle bar, so the trays shrink away from it
      const [cxw, cyw] = toWorld(stage.left + bw / 2, stage.top + bh - (L * Math.cos(TILT)) / 2 - 34);
      board.position.set(cxw, cyw, 0);
      board.rotation.set(-TILT, 0, 0);
      const usable = L - head - 16;
      const p = STORY.map((_, i) => (i < PLAN ? planP(g, i) : 0));
      const q = STORY.map((_, i) => (i < SHIP ? shipP(g, i) : 0));
      const nB = N - p.reduce((a, b) => a + b, 0);
      const nC = PLAN - q.reduce((a, b) => a + b, 0);
      const spB = Math.min(cardH + (narrow ? 4 : 12), (usable - cardH) / Math.max(1, nB - 1));
      const spC = Math.min(cardH + (narrow ? 4 : 12), (usable - cardH) / Math.max(1, nC - 1));
      const mess = 1 - sortP(g);
      const yTop = L / 2 - head - cardH / 2;

      const planned = p.filter(v => v > 0.5).length, shipped = q.filter(v => v > 0.5).length;
      const active = Math.min(2, Math.max(0, Math.floor(g)));
      drawLabel(0, N - planned, active === 0); drawLabel(1, planned - shipped, active === 1); drawLabel(2, shipped, active === 2);
      labels.forEach((l, i) => { const lw = laneW - 24; l.m.scale.setScalar(lw * wpp); l.m.position.set((laneCx(i) - laneW / 2 + 12 + lw / 2) * wpp, (L / 2 - head / 2) * wpp, 1 * wpp); });

      sun.target.position.copy(board.position);
      sun.position.set(board.position.x - 7, board.position.y + 11, board.position.z + 16);

      items.forEach((it, i) => {
        const r = (k: number) => Math.sin(it.seed * 12.9898 + k * 78.233) * 0.5;
        // backlog: a loose pile that settles into a sorted list
        const idxB = i - p.slice(0, i).reduce((a, b) => a + b, 0);
        let lx = laneCx(0) + r(1) * laneW * 0.32 * mess, ly = yTop - idxB * spB + r(2) * 26 * mess;
        let lz = thick / 2 + 1 + mess * (2 + ((i * 7) % 5) * thick * 1.1);
        let rz = r(3) * 0.7 * mess, flip = 0, lift = 0;
        if (i < PLAN) {   // into the cycle
          const a = p[i], idxC = i - q.slice(0, i).reduce((x, y) => x + y, 0);
          const cx = laneCx(1), cy = yTop - idxC * spC;
          lx += (cx - lx) * a; ly += (cy - ly) * a; rz *= 1 - a; lift += Math.sin(Math.PI * a) * cardW * 0.55;
          lz += (thick / 2 + 1 - lz) * a;
        }
        if (i < SHIP) {   // shipped: flip over onto a growing pile
          const b = q[i];
          const dx = laneCx(2) + i * 3, dy = yTop - i * 7, dz = thick / 2 + 1 + i * (thick + 2);
          lx += (dx - lx) * b; ly += (dy - ly) * b; lz += (dz - lz) * b; lift += Math.sin(Math.PI * b) * cardW * 0.7;
          flip = b; rz = (r(5) * 0.12) * b + rz * (1 - b);
        }
        // before the story starts, every card waits in a deck hovering over the far end of the
        // table; as the stage scrolls in, the deck deals them one by one onto the backlog
        const dc = smooth((t - 0.2 - i * 0.05) / 0.3);
        const deckX = laneCx(0), deckY = yTop, deckZ = thick / 2 + 1 + (N - 1 - i) * (thick + 1.5);
        const fx = deckX + (lx - deckX) * dc, fy = deckY + (ly - deckY) * dc;
        const fz = deckZ + (lz + lift - deckZ) * dc + Math.sin(Math.PI * dc) * cardW * 0.6;
        const fr = r(6) * 0.08 * (1 - dc) + rz * dc + (1 - dc) * 0.18 * Math.sin(Math.PI * dc) * Math.sign(r(7) || 1);
        dummy.position.set(fx * wpp, fy * wpp, fz * wpp);
        dummy.rotation.set(0, Math.PI * flip, fr);
        dummy.updateMatrixWorld();
        dummy.getWorldPosition(it.g.position); dummy.getWorldQuaternion(it.g.quaternion);
        it.g.scale.setScalar(cardW * wpp);
        it.sh.visible = false;
      });
      renderer.render(scene, camera);
    };

    let ro: ResizeObserver | null = null;
    document.fonts.ready.then(() => {
      build(); resize();
      ro = new ResizeObserver(resize); ro.observe(el);
      raf = requestAnimationFrame(frame);
    });
    return () => {
      cancelAnimationFrame(raf); ro?.disconnect();
      items.forEach(it => { it.front.map?.dispose(); it.back.map?.dispose(); });
      labels.forEach(l => l.tex.dispose());
      renderer.dispose(); pmrem.dispose(); renderer.domElement.remove();
    };
  }, []);

  return <div ref={host} aria-hidden className="pointer-events-none fixed inset-0 z-40 [&>canvas]:block [&>canvas]:h-full [&>canvas]:w-full" />;
}
