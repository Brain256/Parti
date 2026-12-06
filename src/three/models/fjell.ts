import { bays, punched, type Kit } from "../kit";

/**
 * Fjell Mid-Rise, Umeå. A corner block: glass shop floor under a white canopy,
 * three floors of red brick, then two set-back floors of white-framed glass boxes with terraces.
 */
export default function fjell(k: Kit) {
  const t = 0.4;
  const gH = 4.8;
  const fh = 3.2;
  const brickTop = gH + 3 * fh;
  const top = brickTop + 2 * fh;

  // L-shaped plan: a long bar on the south street and a wing on the east street
  const A = { x0: -26, z0: -2, x1: 18, z1: 12 };
  const B = { x0: 4, z0: -26, x1: 18, z1: -2 };

  // --- ground floor: shopfront glazing, set back under a white canopy
  const shop = (len: number) => bays(len, 3.4, [0, 1], gH, (_, __, bw) => [{ u: 0.1, v: 0.1, w: bw - 0.2, h: 3.7, mullions: 1, transoms: 1, frame: "frame", fw: 0.05, inset: 0.12 }]);
  const set = 0.9;
  k.volume({ x0: A.x0 + set, z0: A.z0, x1: A.x1 - set, z1: A.z1 - set, floors: 1, fh: gH, mat: "panelDark", t: 0.3, parapet: 0, roof: false, coping: false, sides: { S: { holes: shop(A.x1 - A.x0 - 2 * set) }, W: { holes: shop(A.z1 - A.z0 - set) }, N: { holes: shop(A.x1 - A.x0 - 2 * set) }, E: { skip: true } } });
  k.volume({ x0: B.x0, z0: B.z0 + set, x1: B.x1 - set, z1: A.z1 - set, floors: 1, fh: gH, mat: "panelDark", t: 0.3, parapet: 0, roof: false, coping: false, sides: { E: { holes: shop(A.z1 - B.z0 - 2 * set) }, N: { holes: shop(B.x1 - B.x0 - set) }, W: { holes: shop(B.z1 - B.z0 - set) }, S: { skip: true } } });
  // canopy: a thick white band wrapping both street faces
  k.box("white", A.x0 - 0.4, gH - 0.9, A.z1 - 1.2, A.x1 + 0.4, gH, A.z1 + 0.4);
  k.box("white", A.x1 - 1.2, gH - 0.9, B.z0 - 0.4, A.x1 + 0.4, gH, A.z1 + 0.4);
  k.box("white", A.x0 - 0.4, gH - 0.9, A.z0 - 0.4, A.x0 + 1.2, gH, A.z1 + 0.4);
  // shop sign
  k.box("frame", -6, gH - 0.75, A.z1 + 0.4, 6, gH - 0.2, A.z1 + 0.46);

  // --- three floors of red brick with tall punched windows
  const brickHoles = (len: number, count: number) => punched(len, { from: 0, to: 3, fh, count, w: 0.95, h: 1.9, sillH: 0.75, frame: "frame", sill: "sill", inset: 0.2 });
  k.volume({ ...A, y0: gH, floors: 3, fh, mat: "brickRed", t, parapet: 0.6, coping: "white", slab: "clt", sides: { S: { holes: brickHoles(44, 24) }, N: { holes: brickHoles(44, 16) }, W: { holes: brickHoles(14, 6) }, E: { skip: true } } });
  k.volume({ ...B, z1: A.z0, y0: gH, floors: 3, fh, mat: "brickRed", t, parapet: 0.6, coping: "white", slab: "clt", sides: { S: { skip: true }, E: { holes: brickHoles(24, 12) }, W: { holes: brickHoles(24, 10) }, N: { holes: brickHoles(14, 6) } } });
  k.wall({ x: A.x1, z: A.z1 - t, y: gH, angle: Math.PI / 2, length: A.z1 - A.z0 - t, height: 3 * fh + 0.6, t, mat: "brickRed", holes: brickHoles(A.z1 - A.z0 - t, 6) });
  // brick soldier course above each floor
  for (let f = 1; f <= 3; f++) {
    const y = gH + f * fh - 0.32;
    k.box("brickBrown", A.x0 - 0.05, y, A.z1, A.x1 + 0.05, y + 0.2, A.z1 + 0.05);
    k.box("brickBrown", A.x1, y, B.z0 - 0.05, A.x1 + 0.05, y + 0.2, A.z1 + 0.05);
  }

  // --- set-back glass floors with white-framed boxes reaching out over the terraces
  const back = 3;
  const glass = (len: number) => bays(len, 1.8, [0, 2], fh, (_, __, bw) => [{ u: 0.06, v: 0.12, w: bw - 0.12, h: 2.85, frame: "frameLight", fw: 0.05 }]);
  const UA = { x0: A.x0 + 2, z0: A.z0, x1: A.x1 - back, z1: A.z1 - back };
  const UB = { x0: B.x0, z0: B.z0 + 2, x1: B.x1 - back, z1: A.z0 };
  k.volume({ ...UA, y0: brickTop, floors: 2, fh, mat: "white", t: 0.3, parapet: 0.5, coping: "white", noBaseSlab: true, sides: { S: { holes: glass(UA.x1 - UA.x0) }, W: { holes: glass(UA.z1 - UA.z0) }, N: { holes: glass(UA.x1 - UA.x0) }, E: { holes: glass(UA.z1 - UA.z0) } } });
  k.volume({ ...UB, y0: brickTop, floors: 2, fh, mat: "white", t: 0.3, parapet: 0.5, coping: "white", noBaseSlab: true, sides: { S: { skip: true }, E: { holes: glass(UB.z1 - UB.z0) }, W: { holes: glass(UB.z1 - UB.z0) }, N: { holes: glass(UB.x1 - UB.x0) } } });

  /** A box with a thick white frame and a glass front, projecting from the set-back face. */
  const pod = (x0: number, x1: number, z0: number, z1: number, y: number, face: "S" | "E") => {
    const h = fh;
    const f = 0.35;
    k.box("white", x0, y, z0, x1, y + f, z1);
    k.box("white", x0, y + h - f, z0, x1, y + h, z1);
    if (face === "S") {
      k.box("white", x0, y, z0, x0 + f, y + h, z1);
      k.box("white", x1 - f, y, z0, x1, y + h, z1);
      k.box("glass", x0 + f, y + f, z1 - 0.25, x1 - f, y + h - f, z1 - 0.2);
      for (let x = x0 + f + 1.4; x < x1 - f - 0.5; x += 1.4) k.box("frameLight", x - 0.03, y + f, z1 - 0.27, x + 0.03, y + h - f, z1 - 0.18);
    } else {
      k.box("white", x0, y, z0, x1, y + h, z0 + f);
      k.box("white", x0, y, z1 - f, x1, y + h, z1);
      k.box("glass", x1 - 0.25, y + f, z0 + f, x1 - 0.2, y + h - f, z1 - f);
      for (let z = z0 + f + 1.4; z < z1 - f - 0.5; z += 1.4) k.box("frameLight", x1 - 0.27, y + f, z - 0.03, x1 - 0.18, y + h - f, z + 0.03);
    }
  };
  for (let i = 0; i < 6; i++) {
    const x = UA.x0 + 1.5 + i * 6.6;
    const f = i % 2;
    pod(x, x + 4.6, UA.z1 - 0.3, A.z1 - 0.4, brickTop + f * fh, "S");
  }
  for (let i = 0; i < 4; i++) {
    const z = UB.z0 + 1.2 + i * 6.4;
    const f = (i + 1) % 2;
    pod(UB.x1 - 0.3, A.x1 - 0.4, z, z + 4.4, brickTop + f * fh, "E");
  }
  // terraces on the brick roof with glass balustrades
  k.box("clt", A.x0 + 0.4, brickTop + 0.6, UA.z1, A.x1 - 0.4, brickTop + 0.7, A.z1 - 0.4);
  k.box("clt", UB.x1, brickTop + 0.6, B.z0 + 0.4, A.x1 - 0.4, brickTop + 0.7, UA.z1);
  k.railing(A.x0 + 0.4, A.z1 - 0.3, A.x1 - 0.3, A.z1 - 0.3, brickTop + 0.6, "glass");
  k.railing(A.x1 - 0.3, B.z0 + 0.4, A.x1 - 0.3, A.z1 - 0.3, brickTop + 0.6, "glass");
  // roof plant and a small top pavilion
  k.volume({ x0: -6, z0: 0, x1: 6, z1: 6, y0: top, floors: 1, fh: 3, mat: "white", parapet: 0.3, coping: "white", slab: false, sides: { S: { holes: glass(12).filter((h) => h.v < 3) } } });

  // --- site: pedestrian street with lamps and benches
  k.surface("paving", -40, -30, 34, 30);
  for (let x = -38; x < 32; x += 2.4) k.box("pavingWarm", x, 0.01, 14, x + 1.2, 0.025, 30);
  for (const x of [-20, -5, 10]) k.lamp(x, 17, 5, true);
  k.lamp(22, 4, 5, true);
  k.lamp(22, -14, 5, true);
  for (const x of [-14, 2]) k.bench(x, 15.2);
  k.bench(20.5, -6, Math.PI / 2);
  for (const [x, z] of [
    [-10, 16],
    [-2, 18],
    [6, 14],
    [21, 8],
    [20, -10],
  ])
    k.person(x, z);
  k.bareTree(-34, 16, 9, 5);
  k.context(-60, -6, -30, 12, 11, 4);
  k.context(24, -40, 40, -18, 22);
  k.context(-20, -44, 2, -8, 16);
}
