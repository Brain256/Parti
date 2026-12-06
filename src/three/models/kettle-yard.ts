import { punched, type Hole, type Kit } from "../kit";

/**
 * Kettle Yard Housing, Helsinki. A U-shaped block around a garden. The street face alternates
 * solid cedar panels with grey window bays, and glazed winter gardens step across it.
 */
export default function kettleYard(k: Kit) {
  const fh = 3.1;
  const floors = 6;
  const t = 0.35;
  const X0 = -24;
  const X1 = 24;
  const Z1 = 12;
  const top = floors * fh;
  const bay = 4;
  const nBays = (X1 - X0) / bay;

  // --- street face: dark ground floor, then grey wall with cedar panels laid over the solid bays
  const groundHoles: Hole[] = [];
  const upperHoles: Hole[] = [];
  for (let b = 0; b < nBays; b++) {
    groundHoles.push({ u: b * bay + 0.6, v: 0.25, w: 2.8, h: 2.55, mullions: 1, frame: "frame" });
    if (b % 2 === 0)
      for (let f = 1; f < floors; f++) upperHoles.push({ u: b * bay + 0.7, v: (f - 1) * fh + 0.75, w: 2.6, h: 1.75, mullions: 1, frame: "frame", inset: 0.2 });
  }
  k.wall({ x: X0, z: Z1, angle: 0, length: X1 - X0, height: fh, t, mat: "panelDark", holes: groundHoles });
  k.wall({ x: X0, z: Z1, y: fh, angle: 0, length: X1 - X0, height: top - fh + 0.6, t, mat: "panelGrey", holes: upperHoles });
  for (let b = 1; b < nBays; b += 2) k.box("cedar", X0 + b * bay + 0.04, fh + 0.12, Z1, X0 + (b + 1) * bay - 0.04, top - 0.1, Z1 + 0.06);
  for (let f = 1; f <= floors; f++) k.box("steel", X0 - 0.1, f * fh - 0.13, Z1 - 0.05, X1 + 0.1, f * fh + 0.13, Z1 + 0.22);

  // winter gardens step across the window bays
  for (let b = 0; b < nBays; b += 2) {
    const e = b / 2;
    for (let f = 1; f < floors; f++) {
      if ((e + f) % 2 !== 0 || e % 3 === 2) continue;
      const x = X0 + b * bay;
      k.winterGarden(x + 0.25, Z1 + 0.22, x + bay - 0.25, Z1 + 1.9, f * fh, fh, "N", "panelGrey");
    }
  }

  // --- courtyard face and ends of the street bar
  const courtHoles = punched(X1 - X0, { from: 0, to: floors, fh, count: 12, w: 1.6, h: 1.8, sillH: 0.75, frame: "frame" }).filter((h) => h.u > 12.4 && h.u + h.w < 35.6);
  k.wall({ x: X1, z: 0, angle: Math.PI, length: X1 - X0, height: top + 0.6, t, mat: "cedar", holes: courtHoles });
  k.wall({
    x: X1,
    z: Z1 - t,
    angle: Math.PI / 2,
    length: Z1 - 2 * t,
    height: top + 0.6,
    t,
    mat: "cedar",
    holes: punched(Z1 - 2 * t, { from: 0, to: floors, fh, count: 2, w: 1.4, h: 1.7, frame: "frame" }),
  });
  k.wall({ x: X0, z: t, angle: -Math.PI / 2, length: Z1 - 2 * t, height: top + 0.6, t, mat: "brickRed" });
  for (let f = 0; f < floors; f++) k.slab("slab", X0 + t, t, X1 - t, Z1 - t, f * fh + (f === 0 ? 0.3 : 0));
  k.slab("concrete", X0 + t, t, X1 - t, Z1 - t, top);
  k.coping("frame", X0, 0, X1, Z1, top + 0.6, t);

  // brick stair tower at the west end, a little taller than the rest
  k.volume({
    x0: X0 - 3.6,
    z0: 0.8,
    x1: X0,
    z1: Z1 + 0.6,
    floors,
    fh,
    mat: "brickRed",
    parapet: 2.0,
    coping: "steel",
    sides: {
      E: { skip: true },
      S: { holes: punched(3.6, { from: 0, to: floors, fh, count: 1, w: 0.7, h: 2.2, sillH: 0.5, frame: "frame" }) },
      W: { holes: punched(11.4, { from: 1, to: floors, fh, count: 2, w: 0.8, h: 1.6, frame: "frame" }) },
    },
  });

  // --- side wings, clad in cedar, framing the garden to the north
  const wing = (x0: number, x1: number) =>
    k.volume({
      x0,
      z0: -16,
      x1,
      z1: 0,
      floors,
      fh,
      mat: "cedar",
      t,
      parapet: 0.6,
      sides: {
        S: { skip: true },
        N: { holes: punched(12, { from: 0, to: floors, fh, count: 3, w: 1.6, h: 1.8, sillH: 0.75, frame: "frame" }) },
        E: { holes: punched(16, { from: 0, to: floors, fh, count: 4, w: 1.6, h: 1.8, sillH: 0.75, frame: "frame" }), mat: x0 < 0 ? "panelGrey" : "cedar" },
        W: { holes: punched(16, { from: 0, to: floors, fh, count: 4, w: 1.6, h: 1.8, sillH: 0.75, frame: "frame" }), mat: x0 < 0 ? "cedar" : "panelGrey" },
      },
    });
  wing(X0, -12);
  wing(12, X1);
  // garden-facing balconies on the wings
  for (let f = 1; f < floors; f++)
    for (const z of [-13.5, -7.5]) {
      k.balcony(-12, z, -10.4, z + 3.2, f * fh, "W", "glass");
      k.balcony(10.4, z, 12, z + 3.2, f * fh, "E", "glass");
    }

  // rooftop pergola with a glass canopy
  const py = top;
  for (const [x, z] of [
    [-20, 2.5],
    [-20, 9.5],
    [-11, 2.5],
    [-11, 9.5],
  ])
    k.box("steel", x - 0.08, py, z - 0.08, x + 0.08, py + 2.8, z + 0.08);
  k.box("steel", -20.2, py + 2.7, 2.3, -10.8, py + 2.9, 2.7);
  k.box("steel", -20.2, py + 2.7, 9.3, -10.8, py + 2.9, 9.7);
  for (let x = -20; x <= -11; x += 1.5) k.box("steel", x - 0.04, py + 2.9, 2.3, x + 0.04, py + 3.0, 9.7);
  k.box("glassClear", -20.2, py + 3.0, 2.3, -10.8, py + 3.04, 9.7);
  k.box("clt", -21, py, 1.5, -10, py + 0.1, 10.5);

  // --- site
  k.surface("paving", -34, 12, 34, 15.5);
  k.box("kerb", -34, 0, 15.4, 34, 0.15, 15.6);
  k.surface("asphalt", -34, 15.6, 34, 26);
  k.surface("grass", -11.6, -18, 11.6, -0.4);
  k.surface("pavingWarm", -2, -18, 2, -0.4, 0.03);
  k.surface("pavingWarm", -11.6, -9.5, 11.6, -7, 0.03);
  k.hedge(-11.5, -19, -3, -18.2, 0.9);
  k.hedge(3, -19, 11.5, -18.2, 0.9);
  k.tree(-6.5, -13, 9, "round", 4);
  k.tree(6.5, -4, 8, "round", 9);
  k.tree(-6, -3.5, 6, "round", 12);
  k.bench(-4.5, -8.25);
  k.bench(4.5, -8.25);
  k.tree(-31, 4, 13, "tall", 21);
  k.tree(-31, -6, 11, "tall", 22);
  for (const x of [-18, -2, 14, 28]) k.tree(x, 14.4, 8, "round", x + 40);
  k.car(-10, 18.5, 0, "carGrey");
  k.car(9, 23, Math.PI, "carWhite");
  k.person(-7, 13.6);
  k.person(3.2, 13.2);
  k.person(1, -9);
  k.lamp(6, 14.6, 5);
  k.context(-48, -12, -34, 10, 14);
  k.context(30, -14, 44, 10, 11);
}
