import { bays, type Hole, type Kit } from "../kit";

/**
 * Harbour Steps. An L-shaped mixed-use block around a planted courtyard: dark metal panels with
 * steel balconies on the west wing, pale stone panels with glass balconies on the north wing.
 */
export default function harbourSteps(k: Kit) {
  const fh = 3.1;
  const gH = 3.6;
  const floors = 4; // above the shop floor
  const top = gH + floors * fh;
  const t = 0.35;

  const W = { x0: -24, x1: -11, z0: -18, z1: 16 };
  const N = { x0: -11, x1: 22, z0: -18, z1: -5 };

  const shop = (len: number): Hole[] => bays(len, 4, [0, 1], gH, (_, __, bw) => [{ u: 0.2, v: 0.1, w: bw - 0.4, h: 3.0, mullions: 1, transoms: 1, frame: "frame", fw: 0.05 }]);
  const flats = (len: number, seed: number, big = 1.6): Hole[] =>
    bays(len, 3.4, [0, floors], fh, (b, f, bw) => {
      const tall = (b * 7 + f * 3 + seed) % 5 === 0;
      return [tall ? { u: 0.5, v: 0.1, w: bw - 1.0, h: 2.6, frame: "frame", transoms: 0, mullions: 1 } : { u: (bw - big) / 2, v: 0.75, w: big, h: 1.65, frame: "frame", mullions: 1 }];
    }, gH);

  // --- west wing: dark metal panels
  k.wall({ x: W.x0, z: W.z1, angle: 0, length: W.x1 - W.x0, height: top + 0.6, t, mat: "panelDark", holes: [...shop(W.x1 - W.x0), ...flats(W.x1 - W.x0, 1)] });
  k.wall({ x: W.x1, z: W.z1 - t, angle: Math.PI / 2, length: W.z1 - N.z1, height: top + 0.6, t, mat: "panelDark", holes: [...shop(W.z1 - N.z1 - t), ...flats(W.z1 - N.z1 - t, 2, 1.9)] });
  k.wall({ x: W.x0, z: W.z0 + t, angle: -Math.PI / 2, length: W.z1 - W.z0 - 2 * t, height: top + 0.6, t, mat: "panelDark", holes: [...shop(W.z1 - W.z0 - 2 * t), ...flats(W.z1 - W.z0 - 2 * t, 3)] });
  // --- north wing: pale stone panels
  k.wall({ x: N.x1, z: N.z0, angle: Math.PI, length: N.x1 - W.x0, height: top + 0.6, t, mat: "panelStone", holes: [...shop(N.x1 - W.x0), ...flats(N.x1 - W.x0, 4)] });
  k.wall({ x: W.x1, z: N.z1, angle: 0, length: N.x1 - W.x1, height: top + 0.6, t, mat: "panelStone", holes: [...shop(N.x1 - W.x1), ...flats(N.x1 - W.x1, 5, 1.9)] });
  k.wall({ x: N.x1, z: N.z1 - 0.01, angle: Math.PI / 2, length: N.z1 - N.z0 - t, height: top + 0.6, t, mat: "panelStone", holes: [...shop(N.z1 - N.z0 - t), ...flats(N.z1 - N.z0 - t, 6)] });
  // the north wing wraps the corner above the west wing's north end
  for (let f = 0; f <= floors; f++) {
    const y = f === 0 ? 0.3 : gH + (f - 1) * fh;
    k.slab("slab", W.x0 + t, W.z0 + t, W.x1 - t, W.z1 - t, y);
    k.slab("slab", W.x1 - t, N.z0 + t, N.x1 - t, N.z1 - t, y);
  }
  k.slab("concrete", W.x0 + t, W.z0 + t, W.x1 - t, W.z1 - t, top);
  k.slab("concrete", W.x1 - t, N.z0 + t, N.x1 - t, N.z1 - t, top);
  // copings and floor lines
  k.coping("frame", W.x0, W.z0, W.x1, W.z1, top + 0.6, t);
  k.coping("frameLight", W.x1, N.z0, N.x1, N.z1, top + 0.6, t);
  k.box("frame", W.x0 - 0.06, gH - 0.15, W.z1 - 0.3, W.x1 + 0.06, gH + 0.1, W.z1 + 0.08);
  k.box("frameLight", W.x1, gH - 0.15, N.z1 - 0.3, N.x1 + 0.06, gH + 0.1, N.z1 + 0.08);

  // steel balconies with black bar railings on the west wing's courtyard face
  for (let f = 1; f <= floors; f++) {
    const y = gH + (f - 1) * fh;
    for (const z of f % 2 ? [-1, 8.5] : [3.5, 12]) k.balcony(W.x1, z, W.x1 + 1.7, z + 3.4, y, "W", "bars", "steel", 0.18);
  }
  // glass balconies and a projecting bay window on the north wing's courtyard face
  for (let f = 1; f <= floors; f++) {
    const y = gH + (f - 1) * fh;
    for (const x of f % 2 ? [-5, 10] : [2, 16]) k.balcony(x, N.z1, x + 3.6, N.z1 + 1.5, y, "N", "glass", "concrete", 0.2);
    const bx = f % 2 ? 4 : -6;
    k.box("panelStone", bx, y, N.z1, bx + 3, y + 0.25, N.z1 + 0.8);
    k.box("panelStone", bx, y + fh - 0.25, N.z1, bx + 3, y + fh, N.z1 + 0.8);
    k.box("glass", bx + 0.1, y + 0.25, N.z1 + 0.7, bx + 2.9, y + fh - 0.25, N.z1 + 0.76);
    for (const x of [bx + 0.05, bx + 2.95]) k.box("glass", x - 0.03, y + 0.25, N.z1, x + 0.03, y + fh - 0.25, N.z1 + 0.76);
  }

  // stair cores
  k.box("core", -20, 0.3, -2, -15, top + 2.4, 2);
  k.box("core", 12, 0.3, -15, 16, top + 2.4, -10);
  k.box("panelDark", -20.1, top, -2.1, -14.9, top + 2.5, 2.1);
  k.box("panelStone", 11.9, top, -15.1, 16.1, top + 2.5, -9.9);

  // --- courtyard: lawn, planting beds, paths, trees and benches
  const cx0 = W.x1;
  const cz0 = N.z1;
  k.surface("pavingWarm", cx0, cz0, 22, 16);
  k.surface("grass", cx0 + 6, cz0 + 9, 20, 15.5, 0.03);
  k.surface("grass", cx0 + 2.5, cz0 + 2.5, cx0 + 9, cz0 + 7, 0.03);
  for (const [x0, z0, x1, z1] of [
    [cx0 + 2.5, cz0 + 2.2, cx0 + 9, cz0 + 2.5],
    [cx0 + 6, cz0 + 8.7, 20, cz0 + 9],
  ])
    k.box("concrete", x0, 0, z0, x1, 0.35, z1);
  k.hedge(cx0 + 10.5, cz0 + 2.5, cx0 + 17, cz0 + 6.5, 0.7);
  k.hedge(cx0 + 2.5, cz0 + 12, cx0 + 5, cz0 + 20, 0.6);
  k.hedge(cx0 + 19, cz0 + 2.5, cx0 + 24, cz0 + 7, 0.6);
  const trees: [number, number, number][] = [
    [cx0 + 5, cz0 + 5, 10],
    [cx0 + 14, cz0 + 12, 9],
    [cx0 + 23, cz0 + 16, 8],
    [cx0 + 26, cz0 + 4, 9],
    [cx0 + 4, cz0 + 17, 7],
  ];
  trees.forEach(([x, z, h], i) => k.tree(x, z, h, "tall", 60 + i));
  k.bench(cx0 + 10, cz0 + 8.2);
  k.bench(cx0 + 18, cz0 + 8.2);
  k.bench(cx0 + 2.2, cz0 + 10, Math.PI / 2);
  for (const [x, z] of [
    [cx0 + 8, cz0 + 9],
    [cx0 + 12, cz0 + 4],
    [cx0 + 20, cz0 + 10],
  ])
    k.person(x, z);
  k.lamp(cx0 + 7, cz0 + 1.5, 4);
  k.lamp(cx0 + 22, cz0 + 8, 4);

  // --- streets and neighbours (the courtyard opens to a lane on the south-east)
  k.surface("paving", -30, -24, 30, -18);
  k.surface("paving", -30, -24, -24, 22);
  k.surface("paving", -24, 16, 30, 22);
  k.surface("asphalt", -44, -34, -30, 30);
  k.surface("asphalt", -44, -34, 40, -24);
  k.context(30, -34, 46, -10, 12);
  k.context(-48, -60, -32, -38, 22);
  k.context(-20, -50, 10, -36, 14);
  k.car(-37, 4, Math.PI / 2, "carGrey");
  k.car(-6, -29, 0, "carDark");
}
