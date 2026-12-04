import type { Filters } from "./types";
import { emptyFilters, runSearch } from "./filters";

export const DEFAULT_BRIEF_TITLE = "Project 2: Housing for a changing climate";
export const DEFAULT_BRIEF =
  "Rethink the way apartment buildings are designed. Propose a mid-rise residential building (40–60 units) on the studio site in Waterloo, ON. Use new sustainable materials and consider passive ecological strategies for heating, cooling and daylight. Submit plans, sections and one detail at 1:20.";

export interface Requirement {
  key: string;
  label: string;
  value: string;
  found: boolean;
}

export interface Suggestion {
  label: string;
  q: string;
  filters: Partial<Filters>;
  count: number;
}

export interface Breakdown {
  requirements: Requirement[];
  suggestions: Suggestion[];
  filters: Partial<Filters>;
  q: string;
}

const CITIES: { re: RegExp; label: string }[] = [
  { re: /waterloo/i, label: "Waterloo, ON: cold winters with heavy snow (climate zone Dfb)" },
  { re: /toronto/i, label: "Toronto, ON: cold winters, humid summers (climate zone Dfa)" },
  { re: /montr[eé]al/i, label: "Montréal, QC: cold, snowy winters (climate zone Dfb)" },
  { re: /vancouver/i, label: "Vancouver, BC: mild, wet winters (climate zone Cfb)" },
  { re: /calgary|edmonton|winnipeg/i, label: "Prairies: very cold, dry winters (climate zone Dfb)" },
];

/**
 * Mock "AI" brief breakdown: simple keyword rules that pull the main
 * requirements out of an assignment brief. Swap for a real API later.
 */
export function analyseBrief(text: string): Breakdown {
  const t = text.toLowerCase();
  const filters: Partial<Filters> = { ...emptyFilters() };
  const reqs: Requirement[] = [];

  // Building type
  const units = text.match(/(\d+)\s*[–-]\s*(\d+)\s*units/i) ?? text.match(/(\d+)\s*units/i);
  const unitStr = units ? (units[2] ? `${units[1]}–${units[2]} units` : `${units[1]} units`) : "";
  let type = "";
  if (/mid-?rise|apartment|residential|housing|flats/.test(t)) {
    type = /mid-?rise/.test(t) || /apartment/.test(t) ? "Mid-rise apartment building" : "Residential building";
    filters.type = ["mid-rise"];
  } else if (/student/.test(t)) {
    type = "Student housing";
    filters.type = ["student"];
  } else if (/mixed[- ]use/.test(t)) {
    type = "Mixed-use building";
    filters.type = ["mixed-use"];
  }
  reqs.push({
    key: "type",
    label: "Building type",
    value: type ? (unitStr ? `${type}, ${unitStr}` : type) : "Not stated. Add the building type to your brief.",
    found: !!type,
  });

  // Materials
  let materials = "";
  if (/timber|wood|clt|glulam/.test(t)) {
    materials = "Mass timber (CLT or glulam)";
    filters.structure = ["mass-timber"];
  } else if (/sustainab|low[- ]carbon|new materials/.test(t)) {
    materials = "New sustainable materials, e.g. mass timber or low-carbon concrete";
    filters.structure = ["mass-timber"];
  } else if (/concrete/.test(t)) {
    materials = "Concrete";
    filters.structure = ["concrete"];
  } else if (/steel/.test(t)) {
    materials = "Steel";
    filters.structure = ["steel"];
  }
  reqs.push({ key: "materials", label: "Materials", value: materials || "No material specified", found: !!materials });

  // Strategy
  const strategies = [
    /heating/.test(t) && "heating",
    /cooling/.test(t) && "cooling",
    /daylight|natural light/.test(t) && "daylight",
    /ventilat/.test(t) && "ventilation",
  ].filter(Boolean) as string[];
  const passive = /passive|ecological/.test(t);
  let strategy = "";
  if (strategies.length) {
    const list =
      strategies.length > 1 ? `${strategies.slice(0, -1).join(", ")} and ${strategies[strategies.length - 1]}` : strategies[0];
    strategy = `${passive ? "Passive " : ""}${list}`;
    strategy = strategy.charAt(0).toUpperCase() + strategy.slice(1);
  } else if (passive) {
    strategy = "Passive environmental strategies";
  }
  reqs.push({ key: "strategy", label: "Strategy", value: strategy || "No environmental strategy mentioned", found: !!strategy });

  // Site & climate
  const city = CITIES.find((c) => c.re.test(text));
  if (city || /cold|snow|winter/.test(t)) filters.climate = ["cold"];
  if (city?.label.startsWith("Vancouver")) filters.climate = ["temperate"];
  reqs.push({
    key: "site",
    label: "Site & climate",
    value: city?.label ?? (/cold|snow|winter/.test(t) ? "Cold climate" : "No site given"),
    found: !!city || /cold|snow|winter/.test(t),
  });

  // Deliverables
  const deliverables = [
    /plans?\b/.test(t) && "plans",
    /sections?\b/.test(t) && "sections",
    /elevations?/.test(t) && "elevations",
    /model/.test(t) && "a physical model",
  ].filter(Boolean) as string[];
  const detail = text.match(/detail[^.]*?(1:\d+)/i) ?? text.match(/(1:\d+)[^.]*detail/i);
  if (detail) deliverables.push(`one ${detail[1]} detail`);
  if (deliverables.some((d) => d === "plans" || d === "sections")) filters.inc = ["plans-sections"];
  const delivText = deliverables.length
    ? deliverables.length > 1
      ? `${deliverables.slice(0, -1).join(", ")} and ${deliverables[deliverables.length - 1]}`
      : deliverables[0]
    : "";
  reqs.push({
    key: "deliverables",
    label: "Deliverables",
    value: delivText ? delivText.charAt(0).toUpperCase() + delivText.slice(1) : "No deliverables listed",
    found: !!delivText,
  });

  const q = /apartment/.test(t) ? "apartment buildings" : "";

  const labelParts = [
    filters.type?.includes("mid-rise") && "Mid-rise housing",
    filters.climate?.includes("cold") && "Cold climate",
    filters.structure?.includes("mass-timber") && "Mass timber",
  ].filter(Boolean) as string[];

  const suggestions: Suggestion[] = [];
  if (labelParts.length) {
    const sf = { ...filters, inc: [] };
    suggestions.push({ label: labelParts.join(" · "), q: "", filters: sf, count: runSearch("", { ...emptyFilters(), ...sf }).length });
  }
  const extra: { label: string; q: string }[] = [
    { label: "Passive ventilation in apartment blocks", q: "passive ventilation" },
    { label: "Courtyard housing with shared circulation", q: "courtyard" },
    { label: "Winter daylight in deep-plan housing", q: "daylight" },
  ];
  for (const e of extra) {
    if (suggestions.length >= 3) break;
    suggestions.push({ ...e, filters: {}, count: runSearch(e.q, emptyFilters()).length });
  }

  return { requirements: reqs, suggestions, filters, q };
}
