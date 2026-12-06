import type { Hole, Kit, MatKey } from "../kit";

/**
 * Elm Lane Rowhouses, Montréal. Six narrow brick houses with raised front doors and stone lintels.
 * Steel stairs climb straight to the upper units' balconies, and one house has a metal rooftop addition.
 */
export default function elmLane(k: Kit) {
  const fh = 3.0;
  const lift = 0.9; // ground floor raised above the street
  const W = 6;
  const D = 12;
  const n = 6;
  const X0 = -(n * W) / 2;
  const Zf = 6; // front face
  const top = lift + 3 * fh;
  const bricks: MatKey[] = ["brickRed", "brickBuff", "brickRed", "brickBuff", "brickBrown", "brickRed"];
  const parapets = [0.9, 0.5, 0.7, 0.5, 0.9, 0.6];
  const upper = [false, false, true, true, false, false]; // houses with a stair to an upper unit

  const lintel = { lintel: "sill" as MatKey, sill: "sill" as MatKey, frame: "frameLight" as MatKey, inset: 0.2 };
  for (let i = 0; i < n; i++) {
    const x0 = X0 + i * W;
    const mat = bricks[i];
    const front: Hole[] = [];
    // ground floor: a big window and the raised front door
    front.push({ u: 0.8, v: lift + 0.5, w: 2.4, h: 1.6, mullions: 1, ...lintel });
    front.push({ u: 3.9, v: lift + 0.02, w: 1.25, h: 2.35, glass: "frameWood", frame: "frameLight", lintel: "sill", inset: 0.2 });
    for (let f = 1; f < 3; f++) {
      const v = lift + f * fh + 0.6;
      front.push({ u: 0.8, v, w: 2.4, h: 1.75, mullions: 1, transoms: 1, ...lintel });
      if (upper[i] && f === 1) front.push({ u: 3.9, v: lift + fh + 0.02, w: 1.25, h: 2.35, glass: "glass", frame: "frameLight", lintel: "sill", inset: 0.2, transoms: 1 });
      else front.push({ u: 3.95, v, w: 1.15, h: 1.75, ...lintel });
    }
    k.volume({
      x0,
      z0: Zf - D,
      x1: x0 + W,
      z1: Zf,
      floors: 3,
      fh,
      y0: lift,
      mat,
      t: 0.35,
      parapet: parapets[i],
      coping: "sill",
      slab: "clt",
      sides: {
        S: { holes: front.map((h) => ({ ...h, v: h.v - lift })) },
        N: { holes: [1, 2, 3].flatMap((f) => [{ u: 1, v: (f - 1) * fh + 0.9, w: 1.6, h: 1.6, frame: "frame" as MatKey }, { u: 3.6, v: (f - 1) * fh + 0.9, w: 1.4, h: 1.6, frame: "frame" as MatKey }]) },
      },
    });
    // raised basement plinth
    k.box("concrete", x0, 0, Zf - D, x0 + W, lift, Zf + 0.03);
    k.box("glass", x0 + 1.0, 0.15, Zf + 0.02, x0 + 3.0, 0.65, Zf + 0.05);
    // decorative brick band and cornice on alternate houses
    if (i % 2 === 1) {
      k.box("sill", x0, top + parapets[i] - 0.5, Zf, x0 + W, top + parapets[i] - 0.2, Zf + 0.25);
      for (let d = 0.2; d < W; d += 0.45) k.box("sill", x0 + d, top + parapets[i] - 0.75, Zf, x0 + d + 0.2, top + parapets[i] - 0.5, Zf + 0.15);
    } else {
      k.box(mat, x0, top + parapets[i] - 0.6, Zf, x0 + W, top + parapets[i] - 0.3, Zf + 0.1);
    }
    // party-wall line
    if (i > 0) k.box("sill", x0 - 0.05, lift, Zf, x0 + 0.05, top + Math.max(parapets[i], parapets[i - 1]), Zf + 0.06);

    // front steps to the raised door
    const dx = x0 + 3.9 + 0.62;
    if (i === 0) {
      // the yellow porch
      const px0 = x0 + 3.4;
      const px1 = x0 + 5.7;
      k.box("paintYellow", px0, 0, Zf, px0 + 0.15, lift + 2.7, Zf + 1.6);
      k.box("paintYellow", px1 - 0.15, 0, Zf, px1, lift + 2.7, Zf + 1.6);
      k.box("paintYellow", px0, lift + 2.6, Zf, px1, lift + 2.85, Zf + 1.7);
      k.box("paintYellow", px0 + 0.15, lift - 0.1, Zf, px1 - 0.15, lift, Zf + 1.6);
      k.stair(dx, Zf + 3.1, 0, Math.PI / 2, 1.8, lift, { solid: true, mat: "paintYellow", run: 0.3 });
      k.box("paintYellow", x0 + 0.3, 0, Zf + 0.3, x0 + 3.3, 0.9, Zf + 0.5);
    } else if (!upper[i]) {
      k.stair(dx, Zf + 1.55, 0, Math.PI / 2, 1.4, lift, { solid: true, mat: "concrete" });
      k.box("concrete", dx - 0.8, lift - 0.15, Zf, dx + 0.8, lift, Zf + 0.5);
      for (const s of [-0.72, 0.72]) k.railing(dx + s, Zf + 1.6, dx + s, Zf + 0.2, 0.3, "bars", 0.9);
    }
  }

  // the two middle houses share a steel balcony and stair to the upper units
  const bx0 = X0 + 2 * W + 0.3;
  const bx1 = X0 + 4 * W - 0.3;
  const by = lift + fh;
  k.balcony(bx0, Zf, bx1, Zf + 1.5, by, "N", "bars", "steel", 0.16);
  for (const x of [bx0 + 0.1, bx1 - 0.1]) k.box("steel", x - 0.05, 0, Zf + 1.35, x + 0.05, by - 0.16, Zf + 1.45);
  // stair runs down beside the balcony, parallel to the street
  k.stair(bx1 + 4.1, Zf + 2.1, 0, Math.PI, 1.1, by, { mat: "steel", run: 0.26 });
  k.box("steel", bx1 - 1.0, by - 0.16, Zf + 1.5, bx1, by, Zf + 2.7);
  k.railing(bx1 - 1.0, Zf + 2.68, bx1, Zf + 2.68, by, "bars");
  for (const i of [2, 3]) {
    const dx = X0 + i * W + 3.9 + 0.62;
    k.stair(dx, Zf + 1.55, 0, Math.PI / 2, 1.3, lift, { solid: true, mat: "concrete" });
  }

  // metal-clad rooftop addition with clerestory windows, set back from the street
  const ax0 = X0 + 3 * W + 0.4;
  const ax1 = X0 + 5 * W - 0.4;
  k.volume({
    x0: ax0,
    z0: Zf - D + 1,
    x1: ax1,
    z1: Zf - 2.5,
    y0: top,
    floors: 1,
    fh: 3.2,
    mat: "ribbed",
    t: 0.25,
    parapet: 0.3,
    coping: "frameLight",
    slab: false,
    sides: {
      S: {
        holes: Array.from({ length: 5 }, (_, j) => ({ u: 0.4 + j * 2.24, v: 0.5, w: 2.0, h: 2.4, frame: "frameLight" as MatKey, transoms: 1 })),
      },
    },
  });
  k.box("clt", ax0, top, Zf - 2.5, ax1, top + 0.1, Zf - 0.4);
  k.railing(ax0, Zf - 0.5, ax1, Zf - 0.5, top + 0.1, "glass");

  // neighbours, front gardens, sidewalk and street
  k.context(X0 - 9, Zf - D, X0 - 0.2, Zf, top + 0.4);
  k.context(-X0 + 0.2, Zf - D, -X0 + 9, Zf, top);
  k.context(X0 - 18, Zf - D, X0 - 9.2, Zf, top - 1);
  k.surface("grass", X0 - 18, Zf, -X0 + 18, Zf + 4);
  for (let i = 0; i < n; i++) k.surface("paving", X0 + i * W + 3.8, Zf, X0 + i * W + 5.3, Zf + 4, 0.03);
  k.surface("paving", X0 - 18, Zf + 4, -X0 + 18, Zf + 6.5);
  k.box("kerb", X0 - 18, 0, Zf + 6.5, -X0 + 18, 0.15, Zf + 6.75);
  k.surface("asphalt", X0 - 18, Zf + 6.75, -X0 + 18, Zf + 16);
  k.surface("paving", X0 - 18, Zf + 16, -X0 + 18, Zf + 18.5);
  k.surface("grass", X0 - 18, Zf - D - 10, -X0 + 18, Zf - D, 0.01);
  k.bareTree(-4, Zf + 3.2, 13, 2);
  k.bareTree(-20, Zf + 5.6, 11, 8);
  k.bareTree(14, Zf + 5.6, 12, 11);
  k.tree(X0 + 2, Zf + 2.2, 2.6, "conifer", 5);
  k.tree(8, Zf - D - 5, 9, "round", 14);
  k.tree(-12, Zf - D - 6, 8, "round", 17);
  k.car(-10, Zf + 8.2, 0, "carGrey");
  k.car(12, Zf + 14.3, Math.PI, "carDark");
  k.person(2, Zf + 5);
  k.person(-14, Zf + 5.4);
}
