import { punched, type Hole, type Kit } from "../kit";

/**
 * Prairie Row Co-op, Winnipeg. A 1912 warehouse: rubble-stone ground floor, buff brick above
 * with deep window reveals, corner pilasters and a heavy dentilled cornice. New CLT floors inside.
 */
export default function prairieRow(k: Kit) {
  const X0 = -14;
  const X1 = 14;
  const Z0 = -11;
  const Z1 = 11;
  const t = 0.6;
  const baseH = 4;
  const fh = 3.4;
  const up = 6;
  const wallTop = baseH + up * fh + 0.7;

  const win = (o: Partial<Hole>): Partial<Hole> => ({ frame: "frame", mullions: 1, transoms: 1, inset: 0.38, sill: "sill", fw: 0.07, ...o });
  // --- rubble-stone ground floor
  const baseHoles = (len: number, count: number, door?: number) => {
    const holes = punched(len, { from: 0, to: 1, fh: baseH, count, w: 1.5, h: 2.3, sillH: 1.0, ...win({}) });
    if (door !== undefined) holes.splice(door, 1, { ...holes[door], v: 0.2, h: 3.1, w: 1.7, mullions: 0, transoms: 0, glass: "frameWood", sill: undefined });
    return holes;
  };
  k.volume({
    x0: X0,
    z0: Z0,
    x1: X1,
    z1: Z1,
    floors: 1,
    fh: baseH,
    mat: "stone",
    t,
    parapet: 0,
    roof: false,
    coping: false,
    slab: "clt",
    sides: {
      S: { holes: baseHoles(28, 8, 0) },
      N: { holes: baseHoles(28, 8) },
      E: { holes: baseHoles(22, 6) },
      W: { holes: baseHoles(22, 6, 5) },
    },
  });

  // --- buff brick upper floors
  const upHoles = (len: number, count: number) => punched(len, { from: 0, to: up, fh, count, w: 1.3, h: 2.05, sillH: 0.75, ...win({}) });
  k.volume({
    x0: X0,
    z0: Z0,
    x1: X1,
    z1: Z1,
    y0: baseH,
    floors: up,
    fh,
    mat: "brickBuff",
    t,
    parapet: 0.7,
    coping: "sill",
    slab: "clt",
    roof: "concrete",
    sides: { S: { holes: upHoles(28, 9) }, N: { holes: upHoles(28, 9) }, E: { holes: upHoles(22, 7) }, W: { holes: upHoles(22, 7) } },
  });

  // corner pilasters
  const p = 1.1;
  const o = 0.14;
  for (const [x, z, sx, sz] of [
    [X0, Z0, -1, -1],
    [X1, Z0, 1, -1],
    [X0, Z1, -1, 1],
    [X1, Z1, 1, 1],
  ]) {
    const xa = sx < 0 ? x - o : x - p;
    const xb = sx < 0 ? x + p : x + o;
    const za = sz < 0 ? z - o : z - p;
    const zb = sz < 0 ? z + p : z + o;
    k.box("brickBuff", xa, baseH, za, xb, wallTop - 0.9, zb);
  }

  // band course over the stone base and a second band below the top floor
  const ring = (y0: number, y1: number, out: number, mat: "sill" | "stone" | "concrete" = "sill") => {
    k.box(mat, X0 - out, y0, Z1 - 0.2, X1 + out, y1, Z1 + out);
    k.box(mat, X0 - out, y0, Z0 - out, X1 + out, y1, Z0 + 0.2);
    k.box(mat, X0 - out, y0, Z0, X0 + 0.2, y1, Z1);
    k.box(mat, X1 - 0.2, y0, Z0, X1 + out, y1, Z1);
  };
  ring(baseH - 0.25, baseH + 0.1, 0.25);
  ring(baseH + 5 * fh - 0.1, baseH + 5 * fh + 0.12, 0.2);
  // cornice: frieze, dentils and a deep projecting cap
  const cy = wallTop - 0.9;
  ring(cy - 0.5, cy - 0.35, 0.18);
  const dent = (ax: number, az: number, bx: number, bz: number, nx: number, nz: number) => {
    const len = Math.hypot(bx - ax, bz - az);
    const n = Math.floor(len / 0.42);
    for (let i = 0; i <= n; i++) {
      const x = ax + ((bx - ax) * i) / n;
      const z = az + ((bz - az) * i) / n;
      k.box("sill", x - 0.09 + nx * 0.12, cy - 0.32, z - 0.09 + nz * 0.12, x + 0.09 + nx * 0.12, cy - 0.06, z + 0.09 + nz * 0.12);
    }
  };
  dent(X0 + 0.1, Z1 + 0.1, X1 - 0.1, Z1 + 0.1, 0, 1);
  dent(X0 + 0.1, Z0 - 0.1, X1 - 0.1, Z0 - 0.1, 0, -1);
  dent(X0 - 0.1, Z0 + 0.3, X0 - 0.1, Z1 - 0.3, -1, 0);
  dent(X1 + 0.1, Z0 + 0.3, X1 + 0.1, Z1 - 0.3, 1, 0);
  ring(cy - 0.06, cy + 0.12, 0.45);
  ring(cy + 0.12, cy + 0.3, 0.7);
  ring(cy + 0.3, cy + 0.38, 0.62, "concrete");

  // corner entrance: stone portico with steps
  const ex = X0 + 0.2;
  k.box("stone", ex - 0.6, 0, Z1, ex + 0.2, 3.6, Z1 + 1.6);
  k.box("stone", ex + 2.4, 0, Z1, ex + 3.2, 3.6, Z1 + 1.6);
  k.box("sill", ex - 0.8, 3.6, Z1, ex + 3.4, 4.0, Z1 + 1.8);
  k.box("sill", ex - 0.9, 4.0, Z1, ex + 3.5, 4.15, Z1 + 1.9);
  for (let i = 0; i < 3; i++) k.box("concrete", ex - 0.2, 0, Z1 + 1.6 + i * 0.32, ex + 2.8, 0.54 - i * 0.18, Z1 + 1.92 + i * 0.32);
  // rooftop stair house
  k.volume({ x0: -3, z0: -6, x1: 3, z1: -1, y0: wallTop - 0.7, floors: 1, fh: 2.8, mat: "brickBuff", parapet: 0.3, coping: "sill", slab: false });
  k.box("core", -3, 0.3, -6, 3, wallTop - 0.7, -1);

  // --- site: corner sidewalks and streets
  k.surface("paving", X0 - 3, Z0 - 6, X1 + 4.5, Z1 + 4.5);
  k.box("kerb", X0 - 3, 0, Z1 + 4.5, X1 + 4.8, 0.15, Z1 + 4.8);
  k.box("kerb", X1 + 4.5, 0, Z0 - 6, X1 + 4.8, 0.15, Z1 + 4.8);
  k.surface("asphalt", X0 - 30, Z1 + 4.8, X1 + 30, Z1 + 16);
  k.surface("asphalt", X1 + 4.8, Z0 - 30, X1 + 16, Z1 + 4.8);
  for (let x = X0 - 28; x < X1 + 28; x += 4) k.box("white", x, 0.02, Z1 + 10.3, x + 2, 0.035, Z1 + 10.5);
  k.bareTree(X1 + 3, Z1 - 4, 13, 4);
  k.bareTree(X1 + 3, Z0 + 2, 11, 9);
  k.bareTree(X0 - 1.5, Z1 + 3.4, 12, 13);
  k.lamp(X0 - 1.8, Z1 + 3.8, 5.5);
  k.person(X0 + 4, Z1 + 3);
  k.person(X1 + 2.5, Z1 + 1);
  k.car(X1 + 7.6, Z0 + 4, Math.PI / 2, "carGrey");
  k.car(X0 + 6, Z1 + 7, 0, "carRed");
  k.context(X0 - 22, Z0 - 4, X0 - 6, Z1 - 6, 7);
  k.context(X0 - 12, Z0 - 22, X1 + 2, Z0 - 6, 6);
  k.context(X1 + 18, Z0 - 8, X1 + 30, Z1 - 4, 11);
}
