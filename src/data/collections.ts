import type { Collection } from "./types";

const DAY = 24 * 60 * 60 * 1000;
const t0 = Date.UTC(2026, 10, 1);

export const seedCollections = (): Collection[] => [
  {
    id: "arch-392",
    name: "ARCH 392 – Housing studio",
    shortName: "ARCH 392",
    items: [
      { slug: "kettle-yard-housing", tags: ["Mid-rise", "Cold climate", "Courtyard"], savedAt: t0 + 6 * DAY },
      {
        slug: "prairie-row-co-op",
        tags: ["Mid-rise", "Cold climate", "Mass timber"],
        note: "Check how the new CLT floors meet the old brick walls.",
        savedAt: t0 + 5 * DAY,
      },
      {
        slug: "fjell-mid-rise",
        tags: ["Mid-rise", "Cold climate", "Mass timber"],
        note: "Stepped terraces could work for our south facade.",
        savedAt: t0 + 4 * DAY,
      },
      { slug: "courtyard-nine", tags: ["Cold climate", "Courtyard"], savedAt: t0 + 3 * DAY },
      { slug: "lakeview-timber-flats", tags: ["Mid-rise", "Mass timber"], savedAt: t0 + 2 * DAY },
      { slug: "harbour-steps", tags: ["Mid-rise", "Courtyard", "Light wells"], savedAt: t0 + 1 * DAY },
      { slug: "elm-lane-rowhouses", tags: ["Cold climate", "Light wells"], savedAt: t0 },
    ],
  },
  {
    id: "thesis",
    name: "Thesis research",
    shortName: "Thesis research",
    items: [
      { slug: "harbour-steps", tags: ["Courtyard"], savedAt: t0 + 3 * DAY },
      { slug: "elm-lane-rowhouses", tags: [], savedAt: t0 + 2 * DAY },
      { slug: "kettle-yard-housing", tags: ["Courtyard"], savedAt: t0 + 1 * DAY },
      { slug: "courtyard-nine", tags: ["Courtyard"], savedAt: t0 },
    ],
  },
];
