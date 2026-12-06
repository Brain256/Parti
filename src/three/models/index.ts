import type { Kit } from "../kit";
import birchline from "./birchline";
import courtyardNine from "./courtyard-nine";
import elmLane from "./elm-lane";
import fjell from "./fjell";
import harbourSteps from "./harbour-steps";
import kettleYard from "./kettle-yard";
import lakeview from "./lakeview";
import prairieRow from "./prairie-row";

export interface ModelDef {
  build: (k: Kit) => void;
  /** Floor-to-floor height, used by the floor-cut slider */
  fh: number;
  floors: number;
  /** Height of each floor's base, when floors are not all the same height */
  levels?: number[];
  /** Default time of day for the sun slider (0 = 8 am, 1 = 6 pm) */
  sun?: number;
  /** Optional camera direction (from the target), default south-east */
  view?: [number, number, number];
}

export const models: Record<string, ModelDef> = {
  "birchline-commons": { build: birchline, fh: 3.2, floors: 7, view: [1.05, 0.62, 1.25] },
  "kettle-yard-housing": { build: kettleYard, fh: 3.1, floors: 6, view: [0.55, 0.5, 1.4] },
  "lakeview-timber-flats": { build: lakeview, fh: 3.3, floors: 8, levels: [0, 3.6, 7.2, 10.4, 13.6, 16.8, 20, 23.2], view: [1.1, 0.55, 1.25] },
  "prairie-row-co-op": { build: prairieRow, fh: 3.4, floors: 7, levels: [0, 4, 7.4, 10.8, 14.2, 17.6, 21], sun: 0.25, view: [-1.05, 0.5, 1.3] },
  "courtyard-nine": { build: courtyardNine, fh: 3.2, floors: 3, view: [1.1, 1.05, 1.2] },
  "fjell-mid-rise": { build: fjell, fh: 3.2, floors: 6, levels: [0, 4.8, 8, 11.2, 14.4, 17.6], view: [1.25, 0.5, 1.15] },
  "harbour-steps": { build: harbourSteps, fh: 3.1, floors: 5, levels: [0, 3.6, 6.7, 9.8, 12.9], view: [1.15, 0.75, 1.2] },
  "elm-lane-rowhouses": { build: elmLane, fh: 3.0, floors: 3, levels: [0.9, 3.9, 6.9], view: [0.45, 0.42, 1.5] },
};
