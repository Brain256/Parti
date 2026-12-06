import { bays, type Kit } from "../kit";

/**
 * Lakeview Timber Flats. A two-storey glass base, a three-storey bar with fine vertical fins,
 * and an offset upper block wrapped in a white frame with deep balconies.
 */
export default function lakeview(k: Kit) {
  const t = 0.3;
  const podH = 3.6;
  const fh = 3.2;
  const y1 = podH * 2; // top of podium
  const y2 = y1 + fh * 3; // top of the finned bar
  const y3 = y2 + fh * 3; // top of the framed block

  // --- glass podium, set back under the bars, with columns on the bar line
  const curtain = (len: number) => bays(len, 3, [0, 2], podH, (_, __, bw) => [{ u: 0.12, v: 0.15, w: bw - 0.24, h: podH - 0.45, mullions: 1, transoms: 0, frame: "frame", fw: 0.05, inset: 0.15 }]);
  k.volume({
    x0: -19,
    z0: -6.5,
    x1: 15,
    z1: 6.5,
    floors: 2,
    fh: podH,
    mat: "panelDark",
    t,
    parapet: 0,
    roof: false,
    coping: false,
    sides: { S: { holes: curtain(34) }, N: { holes: curtain(34) }, E: { holes: curtain(13) }, W: { holes: curtain(13) } },
  });
  for (let x = -21; x <= 17.1; x += 6.35)
    for (const z of [-7.6, 7.6]) k.box("concrete", x - 0.3, 0, z - 0.3, x + 0.3, y1, z + 0.3);
  // entrance canopy
  k.box("white", -4, podH - 0.1, 6.5, 4, podH + 0.25, 10.5);
  for (const x of [-3.7, 3.7]) k.box("steel", x - 0.06, 0, 10.2, x + 0.06, podH - 0.1, 10.3);

  // --- finned bar, cantilevered past the podium
  const B = { x0: -22, x1: 18, z0: -8, z1: 8 };
  const ribbon = (len: number) => bays(len, 1.25, [0, 3], fh, (_, __, bw) => [{ u: 0.1, v: 0.45, w: bw - 0.2, h: 2.4, frame: "frame", fw: 0.04 }], 0);
  k.volume({
    ...B,
    y0: y1,
    floors: 3,
    fh,
    mat: "panelDark",
    t,
    parapet: 0.3,
    coping: "white",
    sides: {
      S: { holes: ribbon(40) },
      N: { holes: ribbon(40) },
      E: { mat: "white", holes: bays(16, 4, [0, 3], fh, () => [{ u: 1.4, v: 0.6, w: 1.2, h: 2.2, frame: "frame" }]) },
      W: { mat: "white", holes: bays(16, 4, [0, 3], fh, () => [{ u: 1.4, v: 0.6, w: 1.2, h: 2.2, frame: "frame" }]) },
    },
  });
  k.box("white", B.x0 - 0.05, y1 - 0.45, B.z0 - 0.05, B.x1 + 0.05, y1, B.z1 + 0.05);
  for (let x = B.x0 + 0.62; x < B.x1; x += 1.25) {
    k.box("white", x - 0.04, y1 - 0.2, B.z1, x + 0.04, y2 + 0.2, B.z1 + 0.45);
    k.box("white", x - 0.04, y1 - 0.2, B.z0 - 0.45, x + 0.04, y2 + 0.2, B.z0);
  }
  for (let f = 1; f < 3; f++) {
    k.box("steel", B.x0, y1 + f * fh - 0.15, B.z1, B.x1, y1 + f * fh + 0.05, B.z1 + 0.25);
    k.box("steel", B.x0, y1 + f * fh - 0.15, B.z0 - 0.25, B.x1, y1 + f * fh + 0.05, B.z0);
  }

  // --- upper block, shifted east, with a deep white frame around the south face
  const U = { x0: -9, x1: 25, z0: -8.5, z1: 8.5 };
  const recess = 2.2;
  const fr = 0.7; // frame thickness
  k.volume({
    ...U,
    y0: y2,
    floors: 3,
    fh,
    mat: "panelDark",
    t,
    parapet: 0.6,
    coping: "white",
    noBaseSlab: true,
    sides: {
      S: { skip: true },
      N: { holes: ribbon(34) },
      E: { mat: "white", holes: bays(17, 4.25, [0, 3], fh, () => [{ u: 1.5, v: 0.6, w: 1.2, h: 2.2, frame: "frame" }]) },
      W: { mat: "white", holes: bays(17, 4.25, [0, 3], fh, () => [{ u: 1.5, v: 0.6, w: 1.2, h: 2.2, frame: "frame" }]) },
    },
  });
  // recessed glass wall and balconies inside the frame
  const gx0 = U.x0 + fr;
  const glen = U.x1 - U.x0 - 2 * fr;
  k.wall({
    x: gx0,
    z: U.z1 - recess,
    y: y2,
    angle: 0,
    length: glen,
    height: 3 * fh,
    t,
    mat: "panelDark",
    holes: bays(glen, 1.6, [0, 3], fh, (_, __, bw) => [{ u: 0.08, v: 0.15, w: bw - 0.16, h: 2.7, frame: "frame", fw: 0.04 }]),
  });
  for (let f = 1; f < 3; f++) {
    const y = y2 + f * fh;
    k.railing(gx0, U.z1 - 0.2, gx0 + glen, U.z1 - 0.2, y, "glass");
    for (let x = gx0 + 5.6; x < gx0 + glen - 1; x += 5.6) k.box("panelDark", x - 0.05, y, U.z1 - recess, x + 0.05, y + fh - 0.25, U.z1 - 0.6);
  }
  k.box("concrete", gx0, y2 - 0.1, U.z1 - recess, gx0 + glen, y2 + 0.1, U.z1 - 0.15);
  k.railing(gx0, U.z1 - 0.2, gx0 + glen, U.z1 - 0.2, y2 + 0.1, "glass");
  // the white frame, lined in warm timber
  const fz0 = U.z1 - recess - 0.05;
  const fz1 = U.z1 + 0.35;
  k.box("white", U.x0 - 0.1, y3 - 0.1, fz0, U.x1 + 0.1, y3 + 0.95, fz1);
  k.box("white", U.x0 - 0.1, y2 - 0.6, fz0, U.x1 + 0.1, y2 - 0.1, fz1);
  k.box("white", U.x0 - 0.1, y2 - 0.6, fz0, U.x0 + fr, y3 + 0.95, fz1);
  k.box("white", U.x1 - fr, y2 - 0.6, fz0, U.x1 + 0.1, y3 + 0.95, fz1);
  k.box("cedar", gx0, y3 - 0.25, fz0, gx0 + glen, y3 - 0.1, fz1 - 0.05);
  k.box("cedar", gx0, y2 - 0.1, fz0, gx0 + 0.08, y3 - 0.1, fz1 - 0.05);
  k.box("cedar", gx0 + glen - 0.08, y2 - 0.1, fz0, gx0 + glen, y3 - 0.1, fz1 - 0.05);
  // underside where the upper block oversails the bar
  k.box("white", B.x1, y2 - 0.6, U.z0 - 0.05, U.x1 + 0.1, y2, U.z1 + 0.35);

  // stair cores (visible when floors are cut) and rooftop plant room
  k.box("core", -14, 0.3, -3, -10, y2, 3);
  k.box("core", 10, 0.3, -3, 14, y3, 3);
  // roof terrace on the lower bar, reached from the west stair
  k.box("white", -14.2, y2, -3.2, -9.8, y2 + 2.9, 3.2);
  k.box("glass", -12.8, y2 + 0.1, 3.2, -11, y2 + 2.4, 3.25);
  k.box("clt", -21.5, y2, -7.5, -9.2, y2 + 0.12, 7.5);
  k.railing(-21.6, -7.6, -21.6, 7.6, y2 + 0.3, "glass");
  for (const [x, z] of [
    [-18, -4],
    [-18, 4],
  ])
    k.box("hedge", x - 1, y2 + 0.12, z - 1.5, x + 1, y2 + 0.7, z + 1.5);
  k.volume({
    x0: 6,
    z0: -5,
    x1: 18,
    z1: 3,
    y0: y3,
    floors: 1,
    fh: 3.2,
    mat: "ribbed",
    parapet: 0.2,
    slab: false,
    coping: "white",
  });
  k.railing(U.x0 + 0.5, U.z0 + 0.5, U.x0 + 0.5, U.z1 - recess, y3 + 0.95, "glass");

  // --- site: plaza, street and trees
  k.surface("paving", -34, -16, 38, 15);
  k.surface("pavingWarm", -8, 6.5, 8, 15, 0.03);
  k.box("kerb", -40, 0, 15, 44, 0.15, 15.3);
  k.surface("asphalt", -40, 15.3, 44, 27);
  for (let x = -36; x < 44; x += 4) k.box("white", x, 0.02, 20.9, x + 2.2, 0.035, 21.1);
  for (let i = 0; i < 8; i++) k.box("white", -30 + i * 0.9, 0.02, 15.5, -29.5 + i * 0.9, 0.035, 26.8);
  for (const x of [-30, -18, 22, 32]) k.tree(x, 12, 9, "round", x + 50);
  k.tree(-31, -6, 12, "tall", 3);
  k.tree(34, -4, 11, "tall", 5);
  for (const [x, z] of [
    [-12, 11],
    [-3, 12.5],
    [6, 11.5],
    [10, 13],
    [24, 13.5],
  ])
    k.person(x, z);
  k.car(26, 18.5, 0, "carDark");
  k.car(-20, 24, Math.PI, "carWhite");
  for (const x of [-26, -8, 10, 28]) k.lamp(x, 14.4, 6);
  k.context(30, -40, 54, -22, 18);
  k.context(-50, -30, -36, -10, 10);
}
