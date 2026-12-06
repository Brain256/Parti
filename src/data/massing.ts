/**
 * Simple 3D massing models, one per project. Each model is a list of boxes in metres
 * (x runs east, z runs south, so +z faces the viewer) stacked by floor.
 * The viewer draws every floor as its own slice so the storeys read clearly.
 */

export type MassingRole = "timber" | "concrete" | "masonry" | "stone" | "glass" | "core" | "green" | "deck" | "stair";

export interface MassingPart {
  role: MassingRole;
  /** West edge, north edge, width (east–west) and depth (north–south), in metres */
  x: number;
  z: number;
  w: number;
  d: number;
  /** Floors this part spans: from (inclusive) to (exclusive), 0 = ground floor */
  from: number;
  to: number;
}

export interface Massing {
  /** Floor-to-floor height in metres */
  floorHeight: number;
  parts: MassingPart[];
  /** One sentence on what to look for in the model */
  caption: string;
}

export const roleInfo: Record<MassingRole, { label: string; color: string; opacity?: number }> = {
  timber: { label: "Mass timber", color: "#d6ae78" },
  concrete: { label: "Concrete", color: "#b9bec7" },
  masonry: { label: "Brick / masonry", color: "#b4694c" },
  stone: { label: "Stone base", color: "#8e897f" },
  glass: { label: "Glazing / winter gardens", color: "#86c3ee", opacity: 0.5 },
  core: { label: "Stair & lift core", color: "#4a5263" },
  green: { label: "Courtyard / planting", color: "#86bb6d" },
  deck: { label: "Access decks", color: "#9aa3b0" },
  stair: { label: "Exterior stairs", color: "#5d6676" },
};

/** Roles drawn as thin surfaces instead of full-height floors */
export const flatRoles: Partial<Record<MassingRole, "ground" | "slab">> = {
  green: "ground",
  deck: "slab",
};

const p = (role: MassingRole, x: number, z: number, w: number, d: number, from: number, to: number): MassingPart => ({
  role,
  x,
  z,
  w,
  d,
  from,
  to,
});

export const massing: Record<string, Massing> = {
  "birchline-commons": {
    floorHeight: 3.2,
    caption: "Four timber wings wrap a central light well; the dark core at the back rises one floor above the roof.",
    parts: [
      p("timber", -17, -17, 13, 34, 0, 4),
      p("timber", 4, -17, 13, 34, 0, 4),
      p("timber", -4, 4, 8, 13, 0, 4),
      p("core", -4, -17, 8, 13, 0, 5),
    ],
  },
  "kettle-yard-housing": {
    floorHeight: 3.1,
    caption: "A U-shaped block around a courtyard, with glazed winter gardens along the cold north face.",
    parts: [
      p("concrete", -25, -20, 50, 12, 0, 1),
      p("concrete", -25, -8, 12, 22, 0, 1),
      p("concrete", 13, -8, 12, 22, 0, 1),
      p("timber", -25, -20, 50, 12, 1, 6),
      p("timber", -25, -8, 12, 22, 1, 6),
      p("timber", 13, -8, 12, 22, 1, 6),
      p("glass", -25, -22.5, 50, 2.5, 1, 6),
      p("green", -13, -8, 26, 22, 0, 0),
    ],
  },
  "lakeview-timber-flats": {
    floorHeight: 3.1,
    caption: "A long eight-storey slab: timber floors hung between two concrete cores, on a concrete ground floor.",
    parts: [
      p("concrete", -30, -10, 12, 20, 0, 1),
      p("concrete", -12, -10, 24, 20, 0, 1),
      p("concrete", 18, -10, 12, 20, 0, 1),
      p("timber", -30, -10, 12, 20, 1, 8),
      p("timber", -12, -10, 24, 20, 1, 8),
      p("timber", 18, -10, 12, 20, 1, 8),
      p("core", -18, -10, 6, 20, 0, 9),
      p("core", 12, -10, 6, 20, 0, 9),
    ],
  },
  "prairie-row-co-op": {
    floorHeight: 3.4,
    caption: "The old brick warehouse shell stays; new timber floors inside it continue as a set-back rooftop storey.",
    parts: [
      p("masonry", -16, -12, 32, 24, 0, 6),
      p("timber", -13, -9, 26, 18, 6, 7),
      p("core", -3, -3, 6, 6, 7, 8),
    ],
  },
  "courtyard-nine": {
    floorHeight: 3.0,
    caption: "Nine homes ring a sheltered courtyard: a stone-clad ground floor with a glulam frame above.",
    parts: [
      p("stone", -15, -15, 30, 8, 0, 1),
      p("stone", -15, 7, 30, 8, 0, 1),
      p("stone", -15, -7, 8, 14, 0, 1),
      p("stone", 7, -7, 8, 14, 0, 1),
      p("timber", -15, -15, 30, 8, 1, 3),
      p("timber", -15, 7, 30, 8, 1, 3),
      p("timber", -15, -7, 8, 14, 1, 3),
      p("timber", 7, -7, 8, 14, 1, 3),
      p("green", -7, -7, 14, 14, 0, 0),
    ],
  },
  "fjell-mid-rise": {
    floorHeight: 3.1,
    caption: "Timber floors on a concrete podium step back towards the south, so every terrace catches low winter sun.",
    parts: [
      p("concrete", -20, -11, 40, 22, 0, 1),
      p("timber", -20, -11, 40, 22, 1, 3),
      p("timber", -20, -11, 40, 16, 3, 5),
      p("timber", -20, -11, 40, 10, 5, 6),
      p("green", -20, 5, 40, 6, 3, 3),
      p("green", -20, -1, 40, 6, 5, 5),
      p("core", -12, -15, 6, 4, 0, 7),
      p("core", 6, -15, 6, 4, 0, 7),
    ],
  },
  "harbour-steps": {
    floorHeight: 3.3,
    caption: "An L-shaped concrete block with shops at street level; open access decks face the planted courtyard.",
    parts: [
      p("glass", -20, -16, 12, 32, 0, 1),
      p("glass", -8, -16, 28, 12, 0, 1),
      p("concrete", -20, -16, 12, 32, 1, 5),
      p("concrete", -8, -16, 28, 12, 1, 5),
      p("deck", -8, -4, 1.8, 20, 1, 5),
      p("deck", -6.2, -4, 26.2, 1.8, 1, 5),
      p("core", 16, -2.2, 4, 4, 0, 6),
      p("green", -6.2, -2.2, 26.2, 18.2, 0, 0),
    ],
  },
  "elm-lane-rowhouses": {
    floorHeight: 3.0,
    caption: "Six narrow brick rowhouses; each has its own exterior stair, so none of the heated floor area goes to stairs.",
    parts: [
      ...[0, 1, 2, 3, 4, 5].flatMap((i) => [
        p("masonry", -18 + i * 6 + 0.1, -6, 5.8, 12, 0, 3),
        p("stair", -18 + i * 6 + 0.6, 6, 1.4, 2.6, 0, 2),
      ]),
    ],
  },
};
