import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { asphalt, boards, brick, concrete, grass, panels, paving, seam, stone, type TextureSet } from "./textures";

/**
 * A small kit of architectural parts for building procedural models.
 * Coordinates are metres: x runs east, y up, z south (the default camera looks from the south-east).
 * Every part is merged by material at the end, so a whole building draws in a handful of calls.
 */

// ---------------------------------------------------------------- materials

interface MatDef {
  label?: string;
  /** Site/context materials are never cut by the section plane */
  site?: boolean;
  make: () => THREE.Material;
}

const std = (o: THREE.MeshStandardMaterialParameters) => () => new THREE.MeshStandardMaterial(o);
const tex = (t: () => TextureSet, o: THREE.MeshStandardMaterialParameters & { bumpScale?: number } = {}) => () => {
  const set = t();
  return new THREE.MeshStandardMaterial({ map: set.map, bumpMap: set.bump, bumpScale: 1.2, roughness: 0.85, ...o });
};

export const MATERIALS = {
  timber: { label: "Larch cladding", make: tex(() => boards("#cdb68e", { seed: 11 })) },
  timberGrey: { label: "Weathered timber roof", make: tex(() => boards("#aaa497", { seed: 12, contrast: 0.05 })) },
  cedar: { label: "Cedar cladding", make: tex(() => boards("#b26c3b", { boardW: 0.1, seed: 13, contrast: 0.1 })) },
  darkTimber: { label: "Charred timber", make: tex(() => boards("#3b3735", { boardW: 0.2, seed: 14, contrast: 0.04 }), { roughness: 0.9 }) },
  brickRed: { label: "Red brick", make: tex(() => brick(["#8e3b2a", "#9b4330", "#7f3426", "#a24a35", "#86392b"], "#b8ab9d", 21), { bumpScale: 1.6 }) },
  brickBuff: { label: "Buff brick", make: tex(() => brick(["#d9caa4", "#cdbd96", "#e1d4b1", "#c8b58c", "#d4c39d"], "#ddd6c6", 22), { bumpScale: 1.4 }) },
  brickBrown: { label: "Brown brick", make: tex(() => brick(["#a0663d", "#b07447", "#8f5a36", "#c08454", "#9a6240"], "#c4b7a4", 23), { bumpScale: 1.6 }) },
  stone: { label: "Rubble stone", make: tex(() => stone(["#d3ccbf", "#c1b9aa", "#ddd7ca", "#b0a898", "#c9c0ae"], "#e4dfd4", 31), { bumpScale: 2.2, roughness: 0.95 }) },
  concrete: { label: "Concrete", make: tex(() => concrete("#c3c1bc")) },
  panelGrey: { label: "Grey panels", make: tex(() => panels("#7c828a", "#5d6269", 1.2, 0.6, { seed: 41 }), { roughness: 0.6 }) },
  panelDark: { label: "Dark metal panels", make: tex(() => panels("#2e3135", "#1b1d20", 0.9, 3, { seed: 42, variance: 0.02 }), { roughness: 0.45, metalness: 0.3 }) },
  panelStone: { label: "Light stone panels", make: tex(() => panels("#e4e1db", "#c8c4bc", 1.2, 0.6, { seed: 43, variance: 0.025 }), { roughness: 0.8 }) },
  ribbed: { label: "Ribbed metal", make: tex(() => boards("#6a6763", { boardW: 0.06, seed: 44, horizontal: true, contrast: 0.03 }), { roughness: 0.5, metalness: 0.25, bumpScale: 2 }) },
  white: { label: "White metal", make: std({ color: "#f1f0ec", roughness: 0.45, metalness: 0.05 }) },
  metalRoof: { label: "Standing-seam metal roof", make: tex(() => seam("#6c7177"), { roughness: 0.45, metalness: 0.35, bumpScale: 1.5 }) },
  frame: { make: std({ color: "#2d3135", roughness: 0.5, metalness: 0.3 }) },
  frameLight: { make: std({ color: "#dedcd6", roughness: 0.5, metalness: 0.1 }) },
  frameWood: { make: std({ color: "#7a5a3a", roughness: 0.7 }) },
  sill: { make: std({ color: "#d9d4c9", roughness: 0.8 }) },
  glass: {
    label: "Glazing",
    make: () => new THREE.MeshPhysicalMaterial({ color: "#5d7685", metalness: 0.15, roughness: 0.04, envMapIntensity: 2.2, clearcoat: 1, clearcoatRoughness: 0.05 }),
  },
  glassLit: {
    make: () => new THREE.MeshPhysicalMaterial({ color: "#5d7685", metalness: 0.15, roughness: 0.04, envMapIntensity: 2.2, clearcoat: 1, clearcoatRoughness: 0.05, emissive: "#ffbf6e", emissiveIntensity: 0 }),
  },
  glassClear: {
    label: "Glass balustrades",
    make: () => new THREE.MeshPhysicalMaterial({ color: "#d6ecf4", metalness: 0, roughness: 0.03, transparent: true, opacity: 0.28, depthWrite: false, envMapIntensity: 1.5 }),
  },
  slab: { label: "Floor slabs", make: std({ color: "#d4d1cb", roughness: 0.9 }) },
  clt: { label: "CLT floors", make: tex(() => boards("#dcc293", { boardW: 0.6, seed: 15, contrast: 0.03 }), { roughness: 0.8, bumpScale: 0.6 }) },
  steel: { label: "Steel", make: std({ color: "#3a3e43", roughness: 0.4, metalness: 0.6 }) },
  paintYellow: { label: "Painted porch", make: std({ color: "#d9b43a", roughness: 0.6 }) },
  core: { label: "Stair & lift core", make: std({ color: "#9aa0a8", roughness: 0.9 }) },
  // site and context
  grass: { site: true, make: tex(grass, { roughness: 1, bumpScale: 0.8 }) },
  paving: { site: true, make: tex(() => paving(), { roughness: 0.95 }) },
  pavingWarm: { site: true, make: tex(() => paving("#d6cbb8", 0.4, 81), { roughness: 0.95 }) },
  asphalt: { site: true, make: tex(asphalt, { roughness: 0.95 }) },
  kerb: { site: true, make: std({ color: "#bdbab3", roughness: 0.9 }) },
  plinth: { site: true, make: std({ color: "#ecebe7", roughness: 1 }) },
  context: { site: true, label: "Neighbouring buildings", make: std({ color: "#e4e2dd", roughness: 1 }) },
  leaf: { site: true, make: std({ color: "#6f9a4c", roughness: 0.9, flatShading: false }) },
  leaf2: { site: true, make: std({ color: "#8bb35a", roughness: 0.9, flatShading: false }) },
  leaf3: { site: true, make: std({ color: "#4f7a3f", roughness: 0.9, flatShading: false }) },
  hedge: { site: true, make: std({ color: "#5d8744", roughness: 1, flatShading: false }) },
  trunk: { site: true, make: std({ color: "#5d4a3a", roughness: 1 }) },
  figure: { site: true, make: std({ color: "#f4f3ef", roughness: 0.8 }) },
  bench: { site: true, make: std({ color: "#7a6a58", roughness: 0.8 }) },
  carRed: { site: true, make: std({ color: "#9c2f2a", roughness: 0.35, metalness: 0.4 }) },
  carGrey: { site: true, make: std({ color: "#8d9298", roughness: 0.35, metalness: 0.4 }) },
  carDark: { site: true, make: std({ color: "#2a2f36", roughness: 0.35, metalness: 0.4 }) },
  carWhite: { site: true, make: std({ color: "#e8e8e6", roughness: 0.35, metalness: 0.3 }) },
  carGlass: { site: true, make: std({ color: "#1d242b", roughness: 0.1, metalness: 0.5 }) },
  tyre: { site: true, make: std({ color: "#1a1a1a", roughness: 0.9 }) },
  lamp: { site: true, make: std({ color: "#2b2e31", roughness: 0.5, metalness: 0.5 }) },
  globe: { site: true, make: std({ color: "#fbf6e6", roughness: 0.3, emissive: "#fff2cc", emissiveIntensity: 0.3 }) },
} satisfies Record<string, MatDef>;

export type MatKey = keyof typeof MATERIALS;

// ---------------------------------------------------------------- openings

export interface Hole {
  /** Position along the wall (u) and up from the wall base (v), in metres */
  u: number;
  v: number;
  w: number;
  h: number;
  glass?: MatKey | false;
  frame?: MatKey | false;
  /** Frame width */
  fw?: number;
  /** How far the glass sits back from the outer face */
  inset?: number;
  /** Number of vertical / horizontal glazing bars */
  mullions?: number;
  transoms?: number;
  /** Opaque panel filling the top of the opening */
  panelTop?: number;
  panelMat?: MatKey;
  sill?: MatKey;
  lintel?: MatKey;
}

/** Evenly spaced punched windows, repeated on each floor in [from, to). */
export function punched(
  length: number,
  o: { from: number; to: number; fh: number; count: number; w: number; h: number; sillH?: number; y0?: number; margin?: number } & Partial<Omit<Hole, "u" | "v" | "w" | "h">>,
): Hole[] {
  const { from, to, fh, count, w, h, sillH = 0.9, y0 = 0, margin = 0, ...rest } = o;
  const usable = length - margin * 2;
  const gap = (usable - count * w) / count;
  const holes: Hole[] = [];
  for (let f = from; f < to; f++)
    for (let i = 0; i < count; i++) holes.push({ ...rest, u: margin + gap / 2 + i * (w + gap), v: y0 + f * fh + sillH, w, h });
  return holes;
}

/** Bays of equal width; `fn` returns the openings for bay i on floor f (in bay-local u). */
export function bays(length: number, bayW: number, floors: [number, number], fh: number, fn: (bay: number, floor: number, bw: number) => Hole[] | null, y0 = 0): Hole[] {
  const n = Math.max(1, Math.round(length / bayW));
  const bw = length / n;
  const out: Hole[] = [];
  for (let f = floors[0]; f < floors[1]; f++)
    for (let b = 0; b < n; b++) for (const h of fn(b, f, bw) ?? []) out.push({ ...h, u: h.u + b * bw, v: h.v + y0 + f * fh });
  return out;
}

// ---------------------------------------------------------------- kit

export type Side = "S" | "E" | "N" | "W";

export interface SideSpec {
  mat?: MatKey;
  holes?: Hole[];
  /** Leave this wall out (e.g. where another block joins) */
  skip?: boolean;
}

export interface VolumeSpec {
  x0: number;
  z0: number;
  x1: number;
  z1: number;
  y0?: number;
  floors: number;
  fh: number;
  mat: MatKey;
  t?: number;
  parapet?: number;
  coping?: MatKey | false;
  slab?: MatKey | false;
  roof?: MatKey | false;
  sides?: Partial<Record<Side, SideSpec>>;
  /** Openings through every floor slab and the roof (light wells, stairs) */
  slabHoles?: [number, number, number, number][];
  /** Skip the ground-floor slab (when it sits on a podium) */
  noBaseSlab?: boolean;
}

export class Kit {
  private geos = new Map<MatKey, THREE.BufferGeometry[]>();
  private m = new THREE.Matrix4();
  private q = new THREE.Quaternion();
  private s = new THREE.Vector3(1, 1, 1);
  private p = new THREE.Vector3();
  /** Bounds of the building itself (not the site), for camera framing and the section cut */
  readonly bounds = new THREE.Box3();

  /** Add a geometry in world space. UVs are projected from world position so textures keep real-world scale. */
  add(mat: MatKey, geo: THREE.BufferGeometry, matrix?: THREE.Matrix4) {
    let g = geo.index ? geo.toNonIndexed() : geo;
    if (g !== geo) geo.dispose();
    if (matrix) g.applyMatrix4(matrix);
    for (const name of Object.keys(g.attributes)) if (!["position", "normal", "uv"].includes(name)) g.deleteAttribute(name);
    if (!g.attributes.normal) g.computeVertexNormals();
    const pos = g.attributes.position as THREE.BufferAttribute;
    const nor = g.attributes.normal as THREE.BufferAttribute;
    const uv = new Float32Array(pos.count * 2);
    for (let i = 0; i < pos.count; i++) {
      const nx = Math.abs(nor.getX(i));
      const ny = Math.abs(nor.getY(i));
      const nz = Math.abs(nor.getZ(i));
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      if (ny >= nx && ny >= nz) {
        uv[i * 2] = x;
        uv[i * 2 + 1] = z;
      } else if (nx >= nz) {
        uv[i * 2] = z;
        uv[i * 2 + 1] = y;
      } else {
        uv[i * 2] = x;
        uv[i * 2 + 1] = y;
      }
    }
    g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    g.clearGroups();
    if (!(MATERIALS[mat] as MatDef).site) {
      g.computeBoundingBox();
      this.bounds.union(g.boundingBox!);
    }
    if (!this.geos.has(mat)) this.geos.set(mat, []);
    this.geos.get(mat)!.push(g);
  }

  private place(x: number, y: number, z: number, rotY = 0) {
    this.q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), rotY);
    this.p.set(x, y, z);
    return this.m.clone().compose(this.p, this.q, this.s);
  }

  /** Axis-aligned box from min/max corners. */
  box(mat: MatKey, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) {
    const w = Math.abs(x1 - x0);
    const h = Math.abs(y1 - y0);
    const d = Math.abs(z1 - z0);
    if (w < 1e-4 || h < 1e-4 || d < 1e-4) return;
    this.add(mat, new THREE.BoxGeometry(w, h, d), this.place((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2));
  }

  /** Box by centre and size, optionally rotated about the vertical. */
  boxAt(mat: MatKey, cx: number, cy: number, cz: number, w: number, h: number, d: number, rotY = 0) {
    this.add(mat, new THREE.BoxGeometry(w, h, d), this.place(cx, cy, cz, rotY));
  }

  /** Local-to-world matrix for a wall running from (x, z) at `angle` (0 = along +x, facing +z). */
  private wallFrame(x: number, y: number, z: number, angle: number) {
    return this.place(x, y, z, angle);
  }

  /**
   * A wall with real openings. The outer face is at the given line; thickness goes inward.
   * angle: 0 runs east facing south, π/2 runs north facing east, π runs west facing north, -π/2 runs south facing west.
   */
  wall(o: { x: number; z: number; y?: number; angle: number; length: number; height?: number; outline?: [number, number][]; t?: number; mat: MatKey; holes?: Hole[] }) {
    const { x, z, y = 0, angle, length, height = 3, t = 0.35, mat, holes = [] } = o;
    const pts = o.outline ?? [
      [0, 0],
      [length, 0],
      [length, height],
      [0, height],
    ];
    const shape = new THREE.Shape(pts.map(([u, v]) => new THREE.Vector2(u, v)));
    for (const h of holes) {
      const path = new THREE.Path();
      path.moveTo(h.u, h.v);
      path.lineTo(h.u + h.w, h.v);
      path.lineTo(h.u + h.w, h.v + h.h);
      path.lineTo(h.u, h.v + h.h);
      path.closePath();
      shape.holes.push(path);
    }
    const geo = new THREE.ExtrudeGeometry(shape, { depth: t, bevelEnabled: false, curveSegments: 1 });
    geo.translate(0, 0, -t);
    const frame = this.wallFrame(x, y, z, angle);
    this.add(mat, geo, frame);
    for (const h of holes) this.opening(h, t, frame);
  }

  /** Glass, frame, bars, sill and lintel for one opening (in wall-local space). */
  private opening(h: Hole, t: number, frame: THREE.Matrix4) {
    const fw = h.fw ?? 0.06;
    const inset = Math.min(h.inset ?? 0.14, t - 0.06);
    const frameMat = h.frame === undefined ? "frame" : h.frame;
    const glassMat = h.glass === undefined ? "glass" : h.glass;
    const local = (geo: THREE.BufferGeometry, cx: number, cy: number, cz: number) => {
      geo.translate(cx, cy, cz);
      return geo;
    };
    const top = h.panelTop ?? 0;
    // About a third of the windows glow warmly at dusk (dark theme)
    const seed = Math.sin(frame.elements[12] * 12.9898 + frame.elements[14] * 78.233 + h.u * 37.719 + h.v * 11.31) * 43758.5453;
    const lit = glassMat === "glass" && seed - Math.floor(seed) < 0.32;
    if (glassMat) this.add(lit ? "glassLit" : glassMat, local(new THREE.BoxGeometry(h.w - fw, h.h - top - fw, 0.03), h.u + h.w / 2, h.v + (h.h - top) / 2, -inset - 0.04), frame);
    if (top > 0) this.add(h.panelMat ?? "panelGrey", local(new THREE.BoxGeometry(h.w, top, 0.06), h.u + h.w / 2, h.v + h.h - top / 2, -inset - 0.04), frame);
    if (frameMat) {
      const ring = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(h.w, 0), new THREE.Vector2(h.w, h.h), new THREE.Vector2(0, h.h)]);
      const inner = new THREE.Path();
      inner.moveTo(fw, fw);
      inner.lineTo(h.w - fw, fw);
      inner.lineTo(h.w - fw, h.h - fw);
      inner.lineTo(fw, h.h - fw);
      inner.closePath();
      ring.holes.push(inner);
      const g = new THREE.ExtrudeGeometry(ring, { depth: 0.08, bevelEnabled: false });
      this.add(frameMat, local(g, h.u, h.v, -inset - 0.08), frame);
      const bars = h.mullions ?? 0;
      for (let i = 1; i <= bars; i++)
        this.add(frameMat, local(new THREE.BoxGeometry(fw * 0.8, h.h - top, 0.07), h.u + (h.w * i) / (bars + 1), h.v + (h.h - top) / 2, -inset - 0.04), frame);
      const tr = h.transoms ?? 0;
      for (let i = 1; i <= tr; i++)
        this.add(frameMat, local(new THREE.BoxGeometry(h.w, fw * 0.8, 0.07), h.u + h.w / 2, h.v + ((h.h - top) * i) / (tr + 1), -inset - 0.04), frame);
      if (top > 0) this.add(frameMat, local(new THREE.BoxGeometry(h.w, fw, 0.07), h.u + h.w / 2, h.v + h.h - top, -inset - 0.04), frame);
    }
    if (h.sill) this.add(h.sill, local(new THREE.BoxGeometry(h.w + 0.12, 0.07, inset + 0.1), h.u + h.w / 2, h.v - 0.035, -inset / 2 + 0.05), frame);
    if (h.lintel) this.add(h.lintel, local(new THREE.BoxGeometry(h.w + 0.24, 0.24, 0.05), h.u + h.w / 2, h.v + h.h + 0.12, 0.02), frame);
  }

  /** A rectangular block: four walls with openings, floor slabs, roof and parapet. */
  volume(o: VolumeSpec) {
    const { x0, z0, x1, z1, y0 = 0, floors, fh, mat, t = 0.35, parapet = 0.9, sides = {} } = o;
    const H = floors * fh + parapet;
    const lx = x1 - x0;
    const lz = z1 - z0;
    const shift = (holes: Hole[] | undefined, by: number) => holes?.map((h) => ({ ...h, u: h.u - by }));
    const S = sides.S ?? {};
    const E = sides.E ?? {};
    const N = sides.N ?? {};
    const W = sides.W ?? {};
    if (!S.skip) this.wall({ x: x0, z: z1, y: y0, angle: 0, length: lx, height: H, t, mat: S.mat ?? mat, holes: S.holes });
    if (!N.skip) this.wall({ x: x1, z: z0, y: y0, angle: Math.PI, length: lx, height: H, t, mat: N.mat ?? mat, holes: N.holes });
    const zs = S.skip ? 0 : t;
    const zn = N.skip ? 0 : t;
    if (!E.skip) this.wall({ x: x1, z: z1 - zs, y: y0, angle: Math.PI / 2, length: lz - zs - zn, height: H, t, mat: E.mat ?? mat, holes: shift(E.holes, zs) });
    if (!W.skip) this.wall({ x: x0, z: z0 + zn, y: y0, angle: -Math.PI / 2, length: lz - zs - zn, height: H, t, mat: W.mat ?? mat, holes: shift(W.holes, zn) });

    const slabMat = o.slab === undefined ? "slab" : o.slab;
    const inX0 = x0 + (W.skip ? 0 : t);
    const inX1 = x1 - (E.skip ? 0 : t);
    const inZ0 = z0 + zn;
    const inZ1 = z1 - zs;
    if (slabMat) {
      for (let f = o.noBaseSlab ? 1 : 0; f < floors; f++) this.slab(slabMat, inX0, inZ0, inX1, inZ1, y0 + f * fh, 0.3, o.slabHoles);
    }
    const roofMat = o.roof === undefined ? "concrete" : o.roof;
    if (roofMat) this.slab(roofMat, inX0, inZ0, inX1, inZ1, y0 + floors * fh, 0.35, o.slabHoles);
    const coping = o.coping === undefined ? "frame" : o.coping;
    if (coping && parapet > 0) {
      const y = y0 + H;
      const c = 0.06;
      if (!S.skip) this.box(coping, x0 - c, y, z1 - t, x1 + c, y + 0.08, z1 + c);
      if (!N.skip) this.box(coping, x0 - c, y, z0 - c, x1 + c, y + 0.08, z0 + t);
      if (!E.skip) this.box(coping, x1 - t, y, z0, x1 + c, y + 0.08, z1);
      if (!W.skip) this.box(coping, x0 - c, y, z0, x0 + t, y + 0.08, z1);
    }
  }

  /** A coping ring along the top of four walls. */
  coping(mat: MatKey, x0: number, z0: number, x1: number, z1: number, y: number, t = 0.35, h = 0.08, over = 0.05) {
    this.box(mat, x0 - over, y, z1 - t, x1 + over, y + h, z1 + over);
    this.box(mat, x0 - over, y, z0 - over, x1 + over, y + h, z0 + t);
    this.box(mat, x0 - over, y, z0 + t, x0 + t, y + h, z1 - t);
    this.box(mat, x1 - t, y, z0 + t, x1 + over, y + h, z1 - t);
  }

  /** Horizontal slab (floor/roof) with optional rectangular openings [x0, z0, x1, z1]. */
  slab(mat: MatKey, x0: number, z0: number, x1: number, z1: number, y: number, thick = 0.3, holes?: [number, number, number, number][]) {
    if (!holes?.length) {
      this.box(mat, x0, y - thick, z0, x1, y, z1);
      return;
    }
    // Shape in (x, -z) so the extrusion (+local z) becomes +y after rotating -90° about x
    const shape = new THREE.Shape([new THREE.Vector2(x0, -z0), new THREE.Vector2(x1, -z0), new THREE.Vector2(x1, -z1), new THREE.Vector2(x0, -z1)]);
    for (const [hx0, hz0, hx1, hz1] of holes) {
      const p = new THREE.Path();
      p.moveTo(hx0, -hz0);
      p.lineTo(hx1, -hz0);
      p.lineTo(hx1, -hz1);
      p.lineTo(hx0, -hz1);
      p.closePath();
      shape.holes.push(p);
    }
    const g = new THREE.ExtrudeGeometry(shape, { depth: thick, bevelEnabled: false });
    g.rotateX(-Math.PI / 2);
    g.translate(0, y - thick, 0);
    this.add(mat, g);
  }

  /** Extrude a 2D profile along an axis. Profile points are (across, up); for axis "z" across = x, for axis "x" across = z. */
  prism(mat: MatKey, profile: [number, number][], axis: "x" | "z", from: number, length: number) {
    if (axis === "z") {
      const g = new THREE.ExtrudeGeometry(new THREE.Shape(profile.map(([a, b]) => new THREE.Vector2(a, b))), { depth: length, bevelEnabled: false });
      g.translate(0, 0, from);
      this.add(mat, g);
    } else {
      const g = new THREE.ExtrudeGeometry(new THREE.Shape(profile.map(([a, b]) => new THREE.Vector2(-a, b))), { depth: length, bevelEnabled: false });
      g.rotateY(Math.PI / 2);
      g.translate(from, 0, 0);
      this.add(mat, g);
    }
  }

  /** Hipped roof over a rectangle, with a fascia band. */
  hipRoof(mat: MatKey, x0: number, z0: number, x1: number, z1: number, y: number, rise: number, overhang = 0.6, fascia: MatKey = "frame") {
    const a = [x0 - overhang, z0 - overhang];
    const b = [x1 + overhang, z1 + overhang];
    const w = b[0] - a[0];
    const d = b[1] - a[1];
    const alongX = w >= d;
    const half = (alongX ? d : w) / 2;
    const r0 = alongX ? [a[0] + half, (a[1] + b[1]) / 2] : [(a[0] + b[0]) / 2, a[1] + half];
    const r1 = alongX ? [b[0] - half, (a[1] + b[1]) / 2] : [(a[0] + b[0]) / 2, b[1] - half];
    const Y = y + 0.25;
    const top = Y + rise;
    const c = [
      [a[0], Y, a[1]],
      [b[0], Y, a[1]],
      [b[0], Y, b[1]],
      [a[0], Y, b[1]],
    ];
    const R0 = [r0[0], top, r0[1]];
    const R1 = [r1[0], top, r1[1]];
    const tri = (p: number[][]) => p.flat();
    const faces = alongX
      ? [tri([c[3], c[2], R1]), tri([c[3], R1, R0]), tri([c[1], c[0], R0]), tri([c[1], R0, R1]), tri([c[0], c[3], R0]), tri([c[2], c[1], R1])]
      : [tri([c[0], c[3], R1]), tri([c[0], R1, R0]), tri([c[2], c[1], R0]), tri([c[2], R0, R1]), tri([c[1], c[0], R0]), tri([c[3], c[2], R1])];
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(faces.flat(), 3));
    g.computeVertexNormals();
    this.add(mat, g);
    // soffit and fascia
    this.box(fascia, a[0], y, a[1], b[0], Y + 0.02, b[1]);
  }

  /** A railing along a straight line: posts, top rail, and glass or vertical bars. */
  railing(x0: number, z0: number, x1: number, z1: number, y: number, kind: "glass" | "bars" = "glass", h = 1.05, mat: MatKey = "steel") {
    const len = Math.hypot(x1 - x0, z1 - z0);
    if (len < 0.05) return;
    const ang = Math.atan2(-(z1 - z0), x1 - x0);
    const f = this.place(x0, y, z0, ang);
    const at = (geo: THREE.BufferGeometry, u: number, v: number) => {
      geo.translate(u, v, 0);
      return geo;
    };
    this.add(mat, at(new THREE.BoxGeometry(len, 0.05, 0.06), len / 2, h), f);
    const posts = Math.max(1, Math.round(len / 1.6));
    for (let i = 0; i <= posts; i++) this.add(mat, at(new THREE.BoxGeometry(0.05, h, 0.05), (len * i) / posts, h / 2), f);
    if (kind === "glass") this.add("glassClear", at(new THREE.BoxGeometry(len, h - 0.15, 0.02), len / 2, (h - 0.15) / 2 + 0.05), f);
    else {
      const n = Math.floor(len / 0.13);
      for (let i = 1; i < n; i++) this.add(mat, at(new THREE.BoxGeometry(0.02, h - 0.1, 0.02), (len * i) / n, (h - 0.1) / 2 + 0.05), f);
      this.add(mat, at(new THREE.BoxGeometry(len, 0.04, 0.04), len / 2, 0.08), f);
    }
  }

  /** A balcony slab with railings on its open sides. `attach` is the side touching the building. */
  balcony(x0: number, z0: number, x1: number, z1: number, y: number, attach: Side, rail: "glass" | "bars" = "glass", slabMat: MatKey = "concrete", thick = 0.22) {
    this.box(slabMat, x0, y - thick, z0, x1, y, z1);
    if (attach !== "N") this.railing(x0, z0, x1, z0, y, rail);
    if (attach !== "S") this.railing(x0, z1, x1, z1, y, rail);
    if (attach !== "W") this.railing(x0, z0, x0, z1, y, rail);
    if (attach !== "E") this.railing(x1, z0, x1, z1, y, rail);
  }

  /** A glazed winter garden box projecting from a facade. */
  winterGarden(x0: number, z0: number, x1: number, z1: number, y: number, h: number, attach: Side, frameMat: MatKey = "panelGrey") {
    this.box(frameMat, x0, y - 0.3, z0, x1, y, z1);
    this.box(frameMat, x0, y + h - 0.3, z0, x1, y + h, z1);
    const sides: [number, number, number, number][] = [];
    if (attach !== "N") sides.push([x0, z0, x1, z0]);
    if (attach !== "S") sides.push([x0, z1, x1, z1]);
    if (attach !== "W") sides.push([x0, z0, x0, z1]);
    if (attach !== "E") sides.push([x1, z0, x1, z1]);
    for (const [ax, az, bx, bz] of sides) {
      const len = Math.hypot(bx - ax, bz - az);
      const ang = Math.atan2(-(bz - az), bx - ax);
      const f = this.place(ax, y, az, ang);
      const g = new THREE.BoxGeometry(len, h - 0.3, 0.03);
      g.translate(len / 2, (h - 0.3) / 2, 0);
      this.add("glassClear", g, f);
      const n = Math.max(1, Math.round(len / 1.2));
      for (let i = 0; i <= n; i++) {
        const p = new THREE.BoxGeometry(0.06, h - 0.3, 0.06);
        p.translate((len * i) / n, (h - 0.3) / 2, 0);
        this.add("frame", p, f);
      }
      const rail = new THREE.BoxGeometry(len, 0.05, 0.05);
      rail.translate(len / 2, 1.0, 0);
      this.add("frame", rail, f);
    }
  }

  /** A straight flight of steps rising along `angle` (0 = toward +x). */
  stair(x: number, z: number, y: number, angle: number, width: number, rise: number, opts: { run?: number; mat?: MatKey; rail?: boolean; solid?: boolean } = {}) {
    const { run = 0.28, mat = "steel", rail = true, solid = false } = opts;
    const steps = Math.max(1, Math.round(rise / 0.18));
    const sr = rise / steps;
    const f = this.place(x, y, z, angle);
    for (let i = 0; i < steps; i++) {
      const h = solid ? sr * (i + 1) : 0.05;
      const g = new THREE.BoxGeometry(run + 0.02, h, width);
      g.translate(i * run + run / 2, solid ? h / 2 : sr * (i + 1) - 0.025, 0);
      this.add(mat, g, f);
    }
    if (!solid) {
      const len = Math.hypot(steps * run, rise);
      const ang = Math.atan2(rise, steps * run);
      for (const side of [-1, 1]) {
        const g = new THREE.BoxGeometry(len, 0.22, 0.04);
        g.rotateZ(ang);
        g.translate((steps * run) / 2, rise / 2 - 0.05, (side * width) / 2);
        this.add(mat, g, f);
        if (rail) {
          const r = new THREE.BoxGeometry(len, 0.04, 0.04);
          r.rotateZ(ang);
          r.translate((steps * run) / 2, rise / 2 + 0.95, (side * width) / 2);
          this.add(mat, r, f);
          for (let i = 0; i <= steps; i += 3) {
            const p = new THREE.BoxGeometry(0.04, 1, 0.04);
            p.translate(i * run, sr * i + 0.5, (side * width) / 2);
            this.add(mat, p, f);
          }
        }
      }
    }
  }

  // ---------------------------------------------------------------- site

  /** Flat ground surface (rectangle). */
  surface(mat: MatKey, x0: number, z0: number, x1: number, z1: number, y = 0.01) {
    this.box(mat, x0, y - 0.02, z0, x1, y, z1);
  }

  /** A raised planting bed or hedge. */
  hedge(x0: number, z0: number, x1: number, z1: number, h = 0.8) {
    const g = new THREE.BoxGeometry(x1 - x0, h, z1 - z0, Math.max(1, Math.round((x1 - x0) / 1.2)), 2, Math.max(1, Math.round((z1 - z0) / 1.2)));
    const pos = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) if (pos.getY(i) > 0) pos.setY(i, pos.getY(i) + Math.sin(pos.getX(i) * 3.1 + pos.getZ(i) * 2.3) * 0.12);
    g.computeVertexNormals();
    this.add("hedge", g, this.place((x0 + x1) / 2, h / 2, (z0 + z1) / 2));
  }

  /** A stylised tree. */
  tree(x: number, z: number, h = 8, kind: "round" | "tall" | "conifer" = "round", seed = 1) {
    let s = seed * 9301 + 49297;
    const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    const trunkH = kind === "conifer" ? h * 0.25 : h * 0.45;
    const tg = new THREE.CylinderGeometry(0.12 * (h / 8), 0.2 * (h / 8), trunkH + 1, 7);
    this.add("trunk", tg, this.place(x, (trunkH + 1) / 2 - 0.5, z));
    const leaves: MatKey[] = ["leaf", "leaf2", "leaf3"];
    const leaf = leaves[Math.floor(r() * 3)];
    if (kind === "conifer") {
      for (let i = 0; i < 3; i++) {
        const cg = new THREE.ConeGeometry(h * (0.26 - i * 0.06), h * 0.42, 8);
        this.add("leaf3", cg, this.place(x, trunkH + h * (0.18 + i * 0.2), z, r() * 3));
      }
      return;
    }
    const blobs = kind === "tall" ? 6 : 7;
    const rad = kind === "tall" ? h * 0.19 : h * 0.22;
    const crownY = trunkH + rad * (kind === "tall" ? 1.6 : 1.1);
    for (let i = 0; i < blobs; i++) {
      const g = new THREE.SphereGeometry(rad * (0.65 + r() * 0.35), 14, 10);
      const pos = g.attributes.position as THREE.BufferAttribute;
      const ph = r() * 10;
      for (let k = 0; k < pos.count; k++) {
        const px = pos.getX(k);
        const py = pos.getY(k);
        const pz = pos.getZ(k);
        const j = 1 + 0.14 * Math.sin(px * 3.1 + ph) * Math.cos(pz * 2.7 + py * 1.9 + ph);
        pos.setXYZ(k, px * j, py * j * (kind === "tall" ? 1.25 : 0.85), pz * j);
      }
      g.computeVertexNormals();
      const a = (i / blobs) * Math.PI * 2 + r();
      const spread = i === 0 ? 0 : rad * (0.55 + r() * 0.35);
      const ox = Math.cos(a) * spread;
      const oz = Math.sin(a) * spread;
      const oy = crownY + (i === 0 ? rad * 0.5 : (r() - 0.4) * rad * 0.9) + (kind === "tall" ? (i / blobs) * h * 0.16 : 0);
      this.add(i % 3 === 0 ? "leaf2" : leaf, g, this.place(x + ox * (kind === "tall" ? 0.6 : 1), oy, z + oz * (kind === "tall" ? 0.6 : 1)));
    }
  }

  /** A simple scale figure, 1.75 m tall. */
  person(x: number, z: number, h = 1.75) {
    const body = new THREE.CapsuleGeometry(0.2 * (h / 1.75), h * 0.5, 4, 8);
    this.add("figure", body, this.place(x, h * 0.45, z));
    this.add("figure", new THREE.SphereGeometry(0.12 * (h / 1.75), 10, 8), this.place(x, h * 0.92, z));
  }

  /** A leafless deciduous tree (recursive branches). */
  bareTree(x: number, z: number, h = 10, seed = 1) {
    let s = seed * 7919 + 17;
    const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    const up = new THREE.Vector3(0, 1, 0);
    const branch = (from: THREE.Vector3, dir: THREE.Vector3, len: number, rad: number, depth: number) => {
      const to = from.clone().addScaledVector(dir, len);
      const g = new THREE.CylinderGeometry(rad * 0.65, rad, len, 5, 1, true);
      g.translate(0, len / 2, 0);
      const q = new THREE.Quaternion().setFromUnitVectors(up, dir);
      this.add("trunk", g, new THREE.Matrix4().compose(from, q, new THREE.Vector3(1, 1, 1)));
      if (depth === 0 || rad < 0.02) return;
      const n = depth > 2 ? 2 : 3;
      for (let i = 0; i < n; i++) {
        const a = r() * Math.PI * 2;
        const tilt = 0.35 + r() * 0.45;
        const d = dir.clone().multiplyScalar(Math.cos(tilt)).add(new THREE.Vector3(Math.cos(a), 0, Math.sin(a)).multiplyScalar(Math.sin(tilt))).normalize();
        d.y = Math.max(d.y, 0.25);
        d.normalize();
        branch(to, d, len * (0.62 + r() * 0.18), rad * 0.62, depth - 1);
      }
    };
    branch(new THREE.Vector3(x, 0, z), up.clone(), h * 0.38, 0.06 * h * 0.3, 5);
  }

  /** A parked car, about 4.4 m long. rotY 0 points along +x. */
  car(x: number, z: number, rotY = 0, paint: MatKey = "carGrey") {
    const f = this.place(x, 0, z, rotY);
    const at = (mat: MatKey, g: THREE.BufferGeometry, cx: number, cy: number, cz: number) => {
      g.translate(cx, cy, cz);
      this.add(mat, g, f);
    };
    at(paint, new THREE.BoxGeometry(4.4, 0.7, 1.8), 0, 0.6, 0);
    at(paint, new THREE.BoxGeometry(2.3, 0.55, 1.6), -0.25, 1.22, 0);
    at("carGlass", new THREE.BoxGeometry(2.1, 0.45, 1.64), -0.25, 1.2, 0);
    for (const [wx, wz] of [[1.35, 0.8], [1.35, -0.8], [-1.35, 0.8], [-1.35, -0.8]]) {
      const w = new THREE.CylinderGeometry(0.33, 0.33, 0.22, 12);
      w.rotateX(Math.PI / 2);
      at("tyre", w, wx, 0.33, wz);
    }
  }

  /** A street lamp, optionally with two globes. */
  lamp(x: number, z: number, h = 4.5, double = false) {
    this.add("lamp", new THREE.CylinderGeometry(0.06, 0.09, h, 8), this.place(x, h / 2, z));
    const offs = double ? [-0.45, 0.45] : [0];
    for (const o of offs) this.add("globe", new THREE.SphereGeometry(0.22, 12, 10), this.place(x + o, h + 0.1, z));
    if (double) this.boxAt("lamp", x, h - 0.15, z, 0.95, 0.05, 0.05);
  }

  bench(x: number, z: number, rotY = 0) {
    this.boxAt("bench", x, 0.45, z, 1.8, 0.08, 0.5, rotY);
    this.boxAt("bench", x, 0.22, z, 0.08, 0.44, 0.45, rotY);
  }

  /** Neighbouring building, drawn as a plain white model block. */
  context(x0: number, z0: number, x1: number, z1: number, h: number, gable?: number) {
    this.box("context", x0, 0, z0, x1, h, z1);
    if (gable) this.prism("context", [[x0, h], [x1, h], [(x0 + x1) / 2, h + gable]], "z", z0, z1 - z0);
  }

  // ---------------------------------------------------------------- output

  /** Merge everything by material. Returns the meshes and which labelled materials appear. */
  build(materials: Map<MatKey, THREE.Material>) {
    const group = new THREE.Group();
    const used: MatKey[] = [];
    for (const [key, list] of this.geos) {
      const merged = mergeGeometries(list, false);
      for (const g of list) g.dispose();
      if (!merged) continue;
      if (!materials.has(key)) materials.set(key, MATERIALS[key].make());
      const mesh = new THREE.Mesh(merged, materials.get(key)!);
      const def = MATERIALS[key] as MatDef;
      mesh.castShadow = key !== "glassClear" && key !== "grass" && key !== "paving" && key !== "asphalt" && key !== "pavingWarm";
      mesh.receiveShadow = true;
      mesh.userData.site = !!def.site;
      mesh.userData.key = key;
      if (key === "glassClear") mesh.renderOrder = 2;
      group.add(mesh);
      if (def.label && !def.site) used.push(key);
    }
    this.geos.clear();
    return { group, used };
  }
}

export const labelFor = (k: MatKey) => (MATERIALS[k] as MatDef).label ?? k;
