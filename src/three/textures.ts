import * as THREE from "three";

/**
 * Procedural material textures, drawn on canvases at runtime (nothing to download).
 * Every generator returns a colour map and a matching height map (for bump relief),
 * plus how many metres one tile covers, so geometry can use real-world UVs.
 */

export interface TextureSet {
  map: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
  /** Metres covered by one tile (u, v) */
  tile: [number, number];
}

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")!] as const;
}

function shade(hex: string, amount: number) {
  const c = new THREE.Color(hex);
  const hsl = { h: 0, s: 0, l: 0 };
  c.getHSL(hsl);
  c.setHSL(hsl.h, hsl.s, Math.min(1, Math.max(0, hsl.l + amount)));
  return `#${c.getHexString()}`;
}

function speckle(ctx: CanvasRenderingContext2D, w: number, h: number, r: () => number, n: number, alpha: number, light = "#ffffff", dark = "#000000") {
  for (let i = 0; i < n; i++) {
    ctx.globalAlpha = alpha * r();
    ctx.fillStyle = r() > 0.5 ? light : dark;
    const s = 1 + r() * 2;
    ctx.fillRect(r() * w, r() * h, s, s);
  }
  ctx.globalAlpha = 1;
}

function finish(color: HTMLCanvasElement, height: HTMLCanvasElement, tile: [number, number]): TextureSet {
  const map = new THREE.CanvasTexture(color);
  map.colorSpace = THREE.SRGBColorSpace;
  const bump = new THREE.CanvasTexture(height);
  for (const t of [map, bump]) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(1 / tile[0], 1 / tile[1]);
    t.anisotropy = 8;
  }
  return { map, bump, tile };
}

/** Timber boards. Vertical boards by default; `horizontal` turns them sideways. */
export function boards(base: string, opts: { boardW?: number; seed?: number; horizontal?: boolean; contrast?: number } = {}): TextureSet {
  const { boardW = 0.14, seed = 1, horizontal = false, contrast = 0.06 } = opts;
  const metres = 2;
  const px = 512;
  const ppm = px / metres;
  const r = rng(seed);
  const [c, ctx] = canvas(px, px);
  const [hc, hctx] = canvas(px, px);
  hctx.fillStyle = "#c8c8c8";
  hctx.fillRect(0, 0, px, px);
  const n = Math.round(metres / boardW);
  const bw = px / n;
  for (let i = 0; i < n; i++) {
    const x = i * bw;
    ctx.fillStyle = shade(base, (r() - 0.5) * contrast * 2);
    ctx.fillRect(x, 0, bw, px);
    // grain
    for (let g = 0; g < 14; g++) {
      ctx.globalAlpha = 0.05 + r() * 0.08;
      ctx.strokeStyle = r() > 0.5 ? shade(base, -0.18) : shade(base, 0.08);
      ctx.lineWidth = 0.6 + r();
      const gx = x + r() * bw;
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      for (let y = 0; y <= px; y += 32) ctx.lineTo(gx + Math.sin(y * 0.02 + g) * 1.5, y);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // board ends (butt joints) at random heights
    if (r() > 0.55) {
      const y = r() * px;
      ctx.fillStyle = shade(base, -0.25);
      ctx.fillRect(x, y, bw, 1.5);
      hctx.fillStyle = "#505050";
      hctx.fillRect(x, y, bw, 1.5);
    }
    // gap between boards
    ctx.fillStyle = shade(base, -0.32);
    ctx.fillRect(x, 0, Math.max(1.5, ppm * 0.008), px);
    hctx.fillStyle = "#303030";
    hctx.fillRect(x, 0, Math.max(2, ppm * 0.01), px);
    // slight raised edge on each board
    hctx.fillStyle = "#e0e0e0";
    hctx.fillRect(x + bw * 0.45, 0, bw * 0.1, px);
  }
  speckle(ctx, px, px, r, 1500, 0.08);
  if (horizontal) {
    const [rc, rctx] = canvas(px, px);
    const [rh, rhctx] = canvas(px, px);
    for (const [src, dst] of [
      [c, rctx],
      [hc, rhctx],
    ] as const) {
      dst.translate(px / 2, px / 2);
      dst.rotate(Math.PI / 2);
      dst.drawImage(src, -px / 2, -px / 2);
    }
    return finish(rc, rh, [metres, metres]);
  }
  return finish(c, hc, [metres, metres]);
}

/** Running-bond brick. */
export function brick(palette: string[], mortar: string, seed = 2): TextureSet {
  const bw = 0.225;
  const bh = 0.075;
  const cols = 4;
  const rows = 8;
  const metresW = cols * bw;
  const metresH = rows * bh;
  const ppm = 560;
  const W = Math.round(metresW * ppm);
  const H = Math.round(metresH * ppm);
  const r = rng(seed);
  const [c, ctx] = canvas(W, H);
  const [hc, hctx] = canvas(W, H);
  ctx.fillStyle = mortar;
  ctx.fillRect(0, 0, W, H);
  hctx.fillStyle = "#3a3a3a";
  hctx.fillRect(0, 0, W, H);
  const m = 0.01 * ppm;
  for (let row = 0; row < rows; row++) {
    const offset = row % 2 ? (bw * ppm) / 2 : 0;
    for (let col = -1; col <= cols; col++) {
      const x = col * bw * ppm + offset;
      const y = row * bh * ppm;
      ctx.fillStyle = shade(palette[Math.floor(r() * palette.length)], (r() - 0.5) * 0.08);
      ctx.fillRect(x + m / 2, y + m / 2, bw * ppm - m, bh * ppm - m);
      hctx.fillStyle = "#d0d0d0";
      hctx.fillRect(x + m / 2, y + m / 2, bw * ppm - m, bh * ppm - m);
    }
  }
  speckle(ctx, W, H, r, 4000, 0.18);
  return finish(c, hc, [metresW, metresH]);
}

/** Coursed rubble stone. */
export function stone(palette: string[], mortar: string, seed = 3): TextureSet {
  const metres = 2.4;
  const px = 512;
  const ppm = px / metres;
  const r = rng(seed);
  const [c, ctx] = canvas(px, px);
  const [hc, hctx] = canvas(px, px);
  ctx.fillStyle = mortar;
  ctx.fillRect(0, 0, px, px);
  hctx.fillStyle = "#404040";
  hctx.fillRect(0, 0, px, px);
  const gap = 0.018 * ppm;
  let y = 0;
  const courses: number[] = [];
  while (y < metres - 0.15) {
    const h = 0.18 + r() * 0.22;
    courses.push(Math.min(h, metres - y));
    y += h;
  }
  const scale = metres / y;
  y = 0;
  for (const ch of courses) {
    const h = ch * scale;
    let x = -r() * 0.4;
    while (x < metres) {
      const w = 0.3 + r() * 0.55;
      const fill = shade(palette[Math.floor(r() * palette.length)], (r() - 0.5) * 0.1);
      const draw = (ox: number) => {
        ctx.fillStyle = fill;
        ctx.beginPath();
        const x0 = (x + ox) * ppm + gap;
        const y0 = y * ppm + gap;
        const x1 = (x + ox + w) * ppm - gap;
        const y1 = (y + h) * ppm - gap;
        ctx.moveTo(x0 + r() * 3, y0 + r() * 3);
        ctx.lineTo(x1 - r() * 3, y0 + r() * 3);
        ctx.lineTo(x1 - r() * 3, y1 - r() * 3);
        ctx.lineTo(x0 + r() * 3, y1 - r() * 3);
        ctx.closePath();
        ctx.fill();
        hctx.fillStyle = `rgb(${190 + r() * 50},${190 + r() * 50},${190 + r() * 50})`;
        hctx.fillRect(x0, y0, x1 - x0, y1 - y0);
      };
      draw(0);
      if (x + w > metres) draw(-metres);
      x += w;
    }
    y += h;
  }
  speckle(ctx, px, px, r, 5000, 0.15);
  return finish(c, hc, [metres, metres]);
}

/** Flat cladding panels on a grid, each panel a slightly different tone. */
export function panels(base: string, joint: string, panelW: number, panelH: number, opts: { seed?: number; variance?: number; texture?: number } = {}): TextureSet {
  const { seed = 4, variance = 0.03, texture = 0.06 } = opts;
  const nx = Math.max(1, Math.round(3 / panelW));
  const ny = Math.max(1, Math.round(3 / panelH));
  const mw = nx * panelW;
  const mh = ny * panelH;
  const ppm = 512 / Math.max(mw, mh);
  const W = Math.round(mw * ppm);
  const H = Math.round(mh * ppm);
  const r = rng(seed);
  const [c, ctx] = canvas(W, H);
  const [hc, hctx] = canvas(W, H);
  hctx.fillStyle = "#c0c0c0";
  hctx.fillRect(0, 0, W, H);
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < ny; j++) {
      ctx.fillStyle = shade(base, (r() - 0.5) * variance * 2);
      ctx.fillRect(i * panelW * ppm, j * panelH * ppm, panelW * ppm, panelH * ppm);
    }
  speckle(ctx, W, H, r, 3000, texture);
  ctx.fillStyle = joint;
  hctx.fillStyle = "#202020";
  const jw = Math.max(1.5, 0.012 * ppm);
  for (let i = 0; i < nx; i++) {
    ctx.fillRect(i * panelW * ppm, 0, jw, H);
    hctx.fillRect(i * panelW * ppm, 0, jw, H);
  }
  for (let j = 0; j < ny; j++) {
    ctx.fillRect(0, j * panelH * ppm, W, jw);
    hctx.fillRect(0, j * panelH * ppm, W, jw);
  }
  return finish(c, hc, [mw, mh]);
}

/** Standing-seam metal (vertical seams). */
export function seam(base: string, spacing = 0.5, seed = 5): TextureSet {
  const metres = 2;
  const px = 512;
  const ppm = px / metres;
  const r = rng(seed);
  const [c, ctx] = canvas(px, px);
  const [hc, hctx] = canvas(px, px);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, px, px);
  hctx.fillStyle = "#808080";
  hctx.fillRect(0, 0, px, px);
  for (let x = 0; x < metres; x += spacing) {
    const X = x * ppm;
    ctx.fillStyle = shade(base, 0.12);
    ctx.fillRect(X, 0, 2, px);
    ctx.fillStyle = shade(base, -0.12);
    ctx.fillRect(X + 2, 0, 2, px);
    hctx.fillStyle = "#ffffff";
    hctx.fillRect(X, 0, 4, px);
  }
  speckle(ctx, px, px, r, 1500, 0.06);
  return finish(c, hc, [metres, metres]);
}

/** Board-formed / smooth concrete. */
export function concrete(base: string, seed = 6): TextureSet {
  const metres = 3;
  const px = 512;
  const ppm = px / metres;
  const r = rng(seed);
  const [c, ctx] = canvas(px, px);
  const [hc, hctx] = canvas(px, px);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, px, px);
  hctx.fillStyle = "#909090";
  hctx.fillRect(0, 0, px, px);
  for (let i = 0; i < 40; i++) {
    ctx.globalAlpha = 0.04;
    ctx.fillStyle = r() > 0.5 ? "#ffffff" : "#000000";
    ctx.beginPath();
    ctx.arc(r() * px, r() * px, 20 + r() * 80, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  speckle(ctx, px, px, r, 6000, 0.12);
  ctx.fillStyle = shade(base, -0.12);
  hctx.fillStyle = "#404040";
  for (let y = 0; y < metres; y += 1.5) {
    ctx.fillRect(0, y * ppm, px, 1.5);
    hctx.fillRect(0, y * ppm, px, 1.5);
  }
  return finish(c, hc, [metres, metres]);
}

/** Ground surfaces. */
export function grass(seed = 7): TextureSet {
  const metres = 6;
  const px = 512;
  const r = rng(seed);
  const [c, ctx] = canvas(px, px);
  const [hc, hctx] = canvas(px, px);
  ctx.fillStyle = "#7da35a";
  ctx.fillRect(0, 0, px, px);
  for (let i = 0; i < 60; i++) {
    ctx.globalAlpha = 0.08;
    ctx.fillStyle = r() > 0.5 ? "#a7c46f" : "#5f8a45";
    ctx.beginPath();
    ctx.arc(r() * px, r() * px, 20 + r() * 60, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  speckle(ctx, px, px, r, 12000, 0.25, "#c4dd8a", "#3f6a2c");
  hctx.fillStyle = "#808080";
  hctx.fillRect(0, 0, px, px);
  speckle(hctx, px, px, r, 8000, 0.5);
  return finish(c, hc, [metres, metres]);
}

export function paving(base = "#c9c6bf", size = 0.6, seed = 8): TextureSet {
  return panels(base, shade(base, -0.15), size, size, { seed, variance: 0.04, texture: 0.12 });
}

export function asphalt(seed = 9): TextureSet {
  const metres = 4;
  const px = 512;
  const r = rng(seed);
  const [c, ctx] = canvas(px, px);
  const [hc, hctx] = canvas(px, px);
  ctx.fillStyle = "#55595f";
  ctx.fillRect(0, 0, px, px);
  speckle(ctx, px, px, r, 16000, 0.3, "#8a8e94", "#2c2f33");
  hctx.fillStyle = "#808080";
  hctx.fillRect(0, 0, px, px);
  speckle(hctx, px, px, r, 10000, 0.6);
  return finish(c, hc, [metres, metres]);
}

/** Vertical gradient used for the sky background. */
export function skyGradient(top: string, horizon: string): THREE.CanvasTexture {
  const [c, ctx] = canvas(4, 256);
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, top);
  g.addColorStop(0.75, horizon);
  g.addColorStop(1, horizon);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 4, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
