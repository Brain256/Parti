import type { FilterGroupId, Filters, Project } from "./types";
import { projects } from "./projects";

export interface FilterOption {
  id: string;
  label: string;
}

export interface FilterGroup {
  id: FilterGroupId;
  label: string;
  options: FilterOption[];
}

export const filterGroups: FilterGroup[] = [
  {
    id: "climate",
    label: "Climate",
    options: [
      { id: "cold", label: "Cold / snow (Dfa–Dfc)" },
      { id: "temperate", label: "Temperate (Cfb)" },
      { id: "hot", label: "Hot / arid (BWh, BSh)" },
    ],
  },
  {
    id: "type",
    label: "Building type",
    options: [
      { id: "mid-rise", label: "Mid-rise housing" },
      { id: "student", label: "Student housing" },
      { id: "mixed-use", label: "Mixed-use" },
    ],
  },
  {
    id: "structure",
    label: "Structure & material",
    options: [
      { id: "mass-timber", label: "Mass timber" },
      { id: "concrete", label: "Concrete" },
      { id: "steel", label: "Steel" },
    ],
  },
  {
    id: "region",
    label: "Region",
    options: [
      { id: "canada", label: "Canada" },
      { id: "nordic", label: "Nordic" },
      { id: "any", label: "Any region" },
    ],
  },
  {
    id: "inc",
    label: "What's included",
    options: [
      { id: "plans-sections", label: "Plans & sections" },
      { id: "cad", label: "CAD files" },
      { id: "free", label: "Free to view" },
    ],
  },
];

export const emptyFilters = (): Filters => ({ climate: [], type: [], structure: [], region: ["any"], inc: [] });

export function optionLabel(group: FilterGroupId, id: string): string {
  return filterGroups.find((g) => g.id === group)?.options.find((o) => o.id === id)?.label ?? id;
}

/** Active filters as a flat list, excluding the "Any region" default. */
export function activeFilterList(f: Filters): { group: FilterGroupId; id: string }[] {
  const out: { group: FilterGroupId; id: string }[] = [];
  for (const g of filterGroups) {
    for (const id of f[g.id]) {
      if (g.id === "region" && id === "any") continue;
      out.push({ group: g.id, id });
    }
  }
  return out;
}

export function toggleFilter(f: Filters, group: FilterGroupId, id: string): Filters {
  const next: Filters = { ...f, [group]: [...f[group]] };
  const list = next[group];
  const has = list.includes(id);
  if (group === "region") {
    if (id === "any") {
      next.region = ["any"];
    } else {
      const regions = has ? list.filter((x) => x !== id) : [...list.filter((x) => x !== "any"), id];
      next.region = regions.length ? regions : ["any"];
    }
    return next;
  }
  next[group] = has ? list.filter((x) => x !== id) : [...list, id];
  return next;
}

export function removeFilter(f: Filters, group: FilterGroupId, id: string): Filters {
  if (!f[group].includes(id)) return f;
  return toggleFilter(f, group, id);
}

/* ---------- URL <-> filters ---------- */

const PARAM: Record<FilterGroupId, string> = {
  climate: "climate",
  type: "type",
  structure: "structure",
  region: "region",
  inc: "inc",
};

export function filtersFromParams(params: URLSearchParams): Filters {
  const f = emptyFilters();
  for (const g of filterGroups) {
    const raw = params.get(PARAM[g.id]);
    if (!raw) continue;
    const valid = raw.split(",").filter((id) => g.options.some((o) => o.id === id));
    if (valid.length) f[g.id] = valid;
  }
  if (!f.region.length) f.region = ["any"];
  return f;
}

export function filtersToParams(f: Filters, q: string): URLSearchParams {
  const p = new URLSearchParams();
  if (q.trim()) p.set("q", q.trim());
  for (const g of filterGroups) {
    const values = g.id === "region" ? f.region.filter((r) => r !== "any") : f[g.id];
    if (values.length) p.set(PARAM[g.id], values.join(","));
  }
  return p;
}

export function searchHref(f: Partial<Filters>, q = ""): string {
  const merged = { ...emptyFilters(), ...f };
  const qs = filtersToParams(merged, q).toString();
  return qs ? `/search?${qs}` : "/search";
}

/* ---------- Matching ---------- */

const STOPWORDS = new Set(["the", "and", "for", "with", "in", "of", "a", "an", "to", "on", "e.g.", "eg", "that", "how", "buildings", "building", "projects", "precedents"]);

function stem(word: string): string {
  return word.replace(/(ies)$/, "y").replace(/(es|s)$/, "");
}

function haystack(p: Project): string {
  return [
    p.name,
    p.architect,
    p.city,
    p.country,
    p.type,
    p.structure.join(" "),
    p.climateNote,
    p.structureDetail,
    p.passiveStrategy,
    p.circulation,
    p.why,
    p.keywords.join(" "),
  ]
    .join(" ")
    .toLowerCase();
}

/** A project matches the text query if any meaningful word in the query appears in its text. */
export function matchesQuery(p: Project, q: string): boolean {
  const words = q
    .toLowerCase()
    .replace(/[“”"']/g, " ")
    .split(/[^a-z0-9éèàçöäå-]+/)
    .filter((w) => w.length > 2 && !STOPWORDS.has(w))
    .map(stem);
  if (!words.length) return true;
  const text = haystack(p);
  return words.some((w) => text.includes(w));
}

function matchesFilters(p: Project, f: Filters): boolean {
  if (f.climate.length && !f.climate.includes(p.climate)) return false;
  if (f.type.length && !f.type.includes(p.type)) return false;
  if (f.structure.length && !f.structure.some((s) => p.structure.includes(s as Project["structure"][number]))) return false;
  const regions = f.region.filter((r) => r !== "any");
  if (regions.length && !regions.includes(p.region)) return false;
  // "What's included" is cumulative: each ticked item must be present.
  for (const inc of f.inc) {
    if (inc === "plans-sections" && !(p.drawings.plans || p.drawings.sections)) return false;
    if (inc === "cad" && !p.cad) return false;
    if (inc === "free" && !p.free) return false;
  }
  return true;
}

export function runSearch(q: string, f: Filters): Project[] {
  return projects.filter((p) => matchesQuery(p, q) && matchesFilters(p, f));
}

export type SortKey = "best" | "newest" | "name";

export function sortProjects(list: Project[], sort: SortKey): Project[] {
  const copy = [...list];
  if (sort === "newest") copy.sort((a, b) => b.year - a.year);
  if (sort === "name") copy.sort((a, b) => a.name.localeCompare(b.name));
  if (sort === "best") copy.sort((a, b) => b.fit.filter((x) => x.ok).length - a.fit.filter((x) => x.ok).length);
  return copy;
}

/** For the empty state: how many results you'd get by removing each active filter. */
export function quickFixes(q: string, f: Filters): { group: FilterGroupId; id: string; count: number }[] {
  return activeFilterList(f)
    .map(({ group, id }) => ({ group, id, count: runSearch(q, removeFilter(f, group, id)).length }))
    .filter((x) => x.count > 0)
    .sort((a, b) => b.count - a.count);
}
