import { bays, punched, type Hole, type Kit, type SideSpec } from "../kit";

/**
 * Courtyard Nine. Homes ring a sheltered courtyard: stone walls on the lower floors,
 * a dark timber band with ribbon windows on top, and low standing-seam metal roofs.
 */
export default function courtyardNine(k: Kit) {
  const fh = 3.2;
  const lowH = 2 * fh;
  const topH = 3.0;
  const roofY = lowH + topH;
  const t = 0.4;

  const outer = (len: number): Hole[] => punched(len, { from: 0, to: 2, fh, count: Math.max(1, Math.round(len / 4.6)), w: 1.7, h: 2.4, sillH: 0.45, frame: "frame", mullions: 1, inset: 0.22 });
  const court = (len: number): Hole[] => bays(len, 3.6, [0, 1], fh, (_, __, bw) => [{ u: 0.25, v: 0.12, w: bw - 0.5, h: 2.75, frame: "frame", mullions: 1, fw: 0.05 }]);
  const ribbon = (len: number): Hole[] => bays(len, 3.2, [0, 1], topH, (_, __, bw) => [{ u: 0.12, v: 1.05, w: bw - 0.24, h: 1.25, frame: "frame", fw: 0.05 }]);

  /** One wing: two stone floors, a timber top floor, and its roof. */
  const wing = (x0: number, z0: number, x1: number, z1: number, inward: "S" | "N" | "E" | "W", skip: ("S" | "N" | "E" | "W")[], roof: "hip" | "flat") => {
    const len = (s: string) => (s === "S" || s === "N" ? x1 - x0 : z1 - z0);
    const sides = (fn: (side: "S" | "N" | "E" | "W") => SideSpec) => ({ S: fn("S"), N: fn("N"), E: fn("E"), W: fn("W") });
    k.volume({
      x0,
      z0,
      x1,
      z1,
      floors: 2,
      fh,
      mat: "stone",
      t,
      parapet: 0,
      roof: false,
      coping: false,
      slab: "clt",
      sides: sides((s) => ({ skip: skip.includes(s), holes: s === inward ? court(len(s)) : outer(len(s)) })),
    });
    k.volume({
      x0,
      z0,
      x1,
      z1,
      y0: lowH,
      floors: 1,
      fh: topH,
      mat: "darkTimber",
      t: 0.3,
      parapet: 0,
      roof: roof === "flat" ? "concrete" : false,
      coping: false,
      slab: "clt",
      sides: sides((s) => ({ skip: skip.includes(s), holes: ribbon(len(s)) })),
    });
    if (roof === "hip") k.hipRoof("metalRoof", x0, z0, x1, z1, roofY, 1.9, 0.75, "darkTimber");
    else {
      k.box("darkTimber", x0 - 0.75, roofY, z0 - 0.75, x1 + 0.75, roofY + 0.45, z1 + 0.75);
      k.box("metalRoof", x0 - 0.6, roofY + 0.45, z0 - 0.6, x1 + 0.6, roofY + 0.5, z1 + 0.6);
    }
  };

  wing(-15, -15, 15, -7, "S", [], "hip");
  wing(-15, -7, -7, 7, "E", ["N", "S"], "hip");
  wing(-15, 7, 3, 15, "N", [], "hip");
  wing(7, -7, 15, 15, "W", ["N"], "flat");

  // glazed entrance link between the south and east wings
  k.box("concrete", 3, 0, 8.5, 7, 0.3, 14.5);
  k.box("darkTimber", 2.8, 3.3, 8.3, 7.2, 3.7, 14.7);
  for (const z of [8.5, 14.5]) {
    k.box("glass", 3, 0.3, z - 0.03, 7, 3.3, z + 0.03);
    for (let x = 3; x <= 7.01; x += 1) k.box("frame", x - 0.04, 0.3, z - 0.05, x + 0.04, 3.3, z + 0.05);
  }

  // roof terrace and skylights on the flat east roof
  k.box("clt", 8, roofY + 0.5, 6, 14, roofY + 0.6, 14);
  k.railing(7.6, 5.5, 7.6, 14.6, roofY + 0.5, "glass");
  k.railing(7.6, 5.5, 14.6, 5.5, roofY + 0.5, "glass");
  for (const z of [-4, 0.5]) k.box("glass", 9.5, roofY + 0.5, z, 12.5, roofY + 0.8, z + 2.5);

  // stone chimney
  k.box("stone", -9, lowH, -12.5, -7.6, roofY + 3.6, -11.1);
  k.box("sill", -9.15, roofY + 3.6, -12.65, -7.45, roofY + 3.75, -10.95);

  // --- courtyard: lawn, path, a tree and planting
  k.surface("grass", -7, -7, 7, 7, 0.02);
  k.surface("pavingWarm", -7, -7, 7, -5.4, 0.04);
  k.surface("pavingWarm", -1, -5.4, 1, 7, 0.04);
  k.hedge(2.4, 1.5, 5.6, 5.6, 0.6);
  k.hedge(-5.6, 1.5, -2.4, 5.6, 0.6);
  k.tree(-3.8, -2, 7, "round", 31);
  k.bench(3.5, -4.5);

  // --- site: lawn, terrace, drive, hedges and woodland
  k.surface("grass", -48, -40, 48, 48);
  k.surface("paving", -16, 15.5, 16, 19, 0.03);
  k.surface("paving", -18.5, -16, -15.5, 19, 0.03);
  k.surface("asphalt", 15.5, -6, 22, 6, 0.03);
  k.surface("asphalt", 22, -4, 48, 4, 0.03);
  for (let i = 0; i < 5; i++) k.box("concrete", -14 + i * 0.6, 0, 19 + i * 0.4, -10, 0.15 * (5 - i), 19.4 + i * 0.4);
  k.hedge(-16, 19.5, 16, 20.5, 0.9);
  k.hedge(-20, -16, -19, 19, 1.0);
  const woods: [number, number, number, "round" | "conifer" | "tall"][] = [
    [-30, -24, 12, "conifer"],
    [-24, -30, 10, "round"],
    [-10, -30, 13, "round"],
    [6, -28, 11, "conifer"],
    [22, -26, 12, "round"],
    [32, -14, 10, "round"],
    [34, 14, 11, "conifer"],
    [28, 30, 12, "round"],
    [-34, 6, 11, "round"],
    [-32, 26, 9, "conifer"],
    [-6, 34, 10, "round"],
    [12, 36, 8, "round"],
  ];
  woods.forEach(([x, z, h, kind], i) => k.tree(x, z, h, kind, i + 40));
  k.car(18.5, -2, Math.PI / 2, "carDark");
  k.person(-6, 17.2);
  k.person(0.5, 0);
  k.context(-40, -44, -24, -32, 7, 3);
}
