export type Climate = "cold" | "temperate" | "hot";
export type BuildingType = "mid-rise" | "student" | "mixed-use" | "rowhouse";
export type Structure = "mass-timber" | "concrete" | "steel" | "masonry";
export type Region = "canada" | "nordic" | "other";

export interface BriefFit {
  label: string;
  ok: boolean;
}

export interface CadFile {
  kind: "2d" | "3d";
  name: string;
  format: string;
}

export interface Project {
  slug: string;
  name: string;
  architect: string;
  city: string;
  country: string;
  countryCode: string;
  year: number;
  units: number;
  storeys: number;
  floorArea: string;
  photo: string;
  /** CSS object-position used to match the crop in the Figma thumbnails */
  photoPosition?: string;
  climate: Climate;
  climateZone: string;
  climateNote: string;
  type: BuildingType;
  structure: Structure[];
  region: Region;
  drawings: { plans: boolean; sections: boolean; details: boolean };
  free: boolean;
  cad: boolean;
  /** What the Pro CAD download contains: 2D drawings and 3D models */
  cadFiles?: CadFile[];
  structureShort: string;
  structureDetail: string;
  passiveStrategy: string;
  circulation: string;
  why: string;
  planCaption: string;
  sectionCaption: string;
  materials: { name: string; note: string }[];
  site: string;
  fit: BriefFit[];
  keywords: string[];
}

export interface CollectionItem {
  slug: string;
  tags: string[];
  note?: string;
  savedAt: number;
}

export interface Collection {
  id: string;
  name: string;
  shortName: string;
  items: CollectionItem[];
}

export type FilterGroupId = "climate" | "type" | "structure" | "region" | "inc";

export type Filters = Record<FilterGroupId, string[]>;
