import { punched, type Kit } from "../kit";

/**
 * Birchline Commons, Trondheim. A tall larch-clad block with a steep east roof and three
 * tall dormers, next to a two-storey timber wing whose roof is a shared terrace.
 */
export default function birchline(k: Kit) {
  const fh = 3.2;
  const t = 0.3;
  const eave = 13.2;
  const top = 21;
  const ridgeX = 6;
  const W = 12;
  const D = 26;
  const slopeY = (x: number) => eave + ((W - x) / (W - ridgeX)) * (top - eave);

  // --- tall block: gable ends follow the roof profile
  k.wall({
    x: 0,
    z: D,
    angle: 0,
    length: W,
    t,
    mat: "timber",
    outline: [
      [0, 0],
      [W, 0],
      [W, eave],
      [ridgeX, top],
      [0, top],
    ],
    holes: [
      { u: 3.4, v: 16.2, w: 1.3, h: 1.5, sill: "sill", frame: "frameWood" },
      { u: 7.4, v: 1.0, w: 1.4, h: 1.7, sill: "sill", frame: "frameWood" },
      { u: 1.6, v: 7.4, w: 0.8, h: 1.6, frame: "frameWood" },
    ],
  });
  k.wall({
    x: W,
    z: 0,
    angle: Math.PI,
    length: W,
    t,
    mat: "timber",
    outline: [
      [0, 0],
      [W, 0],
      [W, top],
      [W - ridgeX, top],
      [0, eave],
    ],
    holes: punched(W, { from: 0, to: 4, fh, count: 3, w: 0.9, h: 1.6, frame: "frameWood", margin: 1 }),
  });
  // long east wall, narrow vertical windows
  k.wall({
    x: W,
    z: D - t,
    angle: Math.PI / 2,
    length: D - 2 * t,
    height: eave,
    t,
    mat: "timber",
    holes: punched(D - 2 * t, { from: 0, to: 4, fh, count: 9, w: 0.7, h: 1.8, sillH: 0.8, frame: "frameWood" }),
  });
  // tall west wall, windows above the wing roof
  k.wall({
    x: 0,
    z: t,
    angle: -Math.PI / 2,
    length: D - 2 * t,
    height: top,
    t,
    mat: "timber",
    holes: [
      ...punched(D - 2 * t, { from: 2, to: 6, fh, count: 4, w: 0.9, h: 1.6, frame: "frameWood", margin: 1 }).filter((h) => h.u < 11 || h.v > 8),
      { u: 12.2, v: 12.8, w: 1.0, h: 2.3, frame: "frameWood", glass: "glass" },
    ],
  });

  // floors, with the light well cut through every slab above the ground floor
  const well: [number, number, number, number][] = [[4, 10, 8, 16]];
  for (let f = 0; f < 7; f++) {
    const y = f * fh;
    const xMax = y < eave ? W - t : Math.min(W - t, W - ((y - eave) / (top - eave)) * (W - ridgeX)) - 0.2;
    k.slab("clt", t, t, xMax, D - t, y + (f === 0 ? 0.3 : 0), 0.3, f === 0 ? undefined : well);
  }
  // shared timber core beside the light well
  k.box("core", 4, 0, 17, 8, top - 0.5, 21);

  // roof: steep east slope and flat top, clad in greyed boards
  k.prism(
    "timberGrey",
    [
      [W + 0.4, eave - 0.25],
      [W + 0.4, eave + 0.1],
      [ridgeX, top + 0.3],
      [ridgeX, top - 0.05],
    ],
    "z",
    -0.2,
    D + 0.4,
  );
  k.box("timberGrey", -0.15, top, -0.2, ridgeX, top + 0.3, D + 0.2);
  k.box("steel", -0.2, top + 0.22, -0.22, -0.05, top + 0.42, D + 0.22);
  // glazed skylight over the light well
  k.box("glass", 2.2, top + 0.3, 10.5, 4.6, top + 0.55, 15.5);
  k.box("frame", 2.1, top + 0.3, 10.4, 4.7, top + 0.4, 15.6);

  // three tall dormers on the east slope
  for (const c of [5.5, 13, 20.5]) {
    const fx = 11.0;
    const y0 = slopeY(fx) - 0.4;
    const y1 = top + 1.4;
    k.wall({
      x: fx,
      z: c + 1.25,
      y: y0,
      angle: Math.PI / 2,
      length: 2.5,
      height: y1 - y0,
      t: 0.22,
      mat: "timberGrey",
      holes: [{ u: 0.45, v: 1.4, w: 1.6, h: y1 - y0 - 2.2, transoms: 2, frame: "frameLight", fw: 0.08 }],
    });
    for (const zz of [c - 1.25, c + 1.03]) k.box("timberGrey", 7.2, y0, zz, fx, y1, zz + 0.22);
    k.box("timberGrey", 7.0, y1, c - 1.4, fx + 0.15, y1 + 0.22, c + 1.4);
    k.box("timberGrey", 7.0, top, c - 1.25, 7.22, y1, c + 1.25);
  }

  // timber plinth line and gutters
  k.box("concrete", -0.06, 0, -0.06, W + 0.06, 0.45, D + 0.06);
  k.box("steel", W + 0.3, eave - 0.3, -0.2, W + 0.5, eave - 0.1, D + 0.2);
  k.box("steel", W + 0.32, 0.4, D - 0.25, W + 0.42, eave - 0.3, D - 0.15);

  // --- two-storey wing to the west
  const wing = { x0: -22, x1: 0, z0: 12, z1: D };
  const wf = 2;
  k.volume({
    ...wing,
    floors: wf,
    fh,
    mat: "timber",
    t,
    parapet: 0.6,
    coping: "sill",
    slab: "clt",
    roof: "timberGrey",
    sides: {
      E: { skip: true },
      S: { holes: punched(22, { from: 0, to: 2, fh, count: 7, w: 1.25, h: 1.5, sillH: 0.95, frame: "frameWood", sill: "sill", margin: 0.4 }) },
      N: { holes: punched(22, { from: 0, to: 2, fh, count: 6, w: 1.2, h: 1.5, frame: "frameWood" }) },
      W: { holes: punched(14, { from: 0, to: 2, fh, count: 3, w: 1.2, h: 1.5, frame: "frameWood" }) },
    },
  });
  k.box("concrete", wing.x0 - 0.06, 0, wing.z0 - 0.06, 0, 0.45, wing.z1 + 0.06);
  const roofY = wf * fh;
  // roof terrace: deck, railing, and a steel stair up to a balcony on the tall block
  k.box("clt", -11, roofY, 12.4, -0.3, roofY + 0.12, 25.6);
  k.railing(-11, 12.4, -11, 25.6, roofY + 0.12, "bars");
  const balcY = 4 * fh;
  k.balcony(-2.6, 12.6, 0, 15.8, balcY, "E", "bars", "steel", 0.18);
  k.stair(-1.0, 25.2, roofY + 0.12, Math.PI / 2, 1.1, balcY - roofY - 0.12, { mat: "steel" });
  for (const [px, pz] of [
    [-2.55, 12.65],
    [-2.55, 15.75],
  ])
    k.box("steel", px, roofY, pz, px + 0.1, balcY, pz + 0.1);

  // --- site
  k.surface("asphalt", -30, 26.5, 26, 44);
  k.surface("paving", -30, 26, 26, 27.2, 0.03);
  k.surface("paving", W, -4, 16, 27.2, 0.02);
  for (let i = 0; i < 5; i++) k.box("paving", -28 + i * 5.5, 0.02, 31.5, -27.9 + i * 5.5, 0.04, 36);
  k.car(-21, 33.8, Math.PI / 2, "carDark");
  k.car(-15.5, 33.8, Math.PI / 2, "carRed");
  k.car(-10, 33.8, -Math.PI / 2, "carDark");
  k.car(-4.5, 33.8, Math.PI / 2, "carWhite");
  k.car(8, 39, 0, "carGrey");
  k.tree(-14, 4, 11, "conifer", 3);
  k.tree(-8, 2, 9, "conifer", 5);
  k.tree(-26, 6, 8, "round", 2);
  k.tree(20, 4, 9, "round", 7);
  k.context(-38, 8, -27, 22, 7, 3.5);
  k.context(22, -10, 34, 4, 9);
  k.lamp(15, 28, 7);
  k.person(14.5, 30);
  k.person(-24, 28);
}
