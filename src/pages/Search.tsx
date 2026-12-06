import { useEffect, useMemo } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import filtersIcon from "../assets/icons/filters.svg";
import emptyIllustration from "../assets/icons/empty-search.svg";
import { Button } from "../components/Button";
import { Checkbox } from "../components/Checkbox";
import { RemovableChip } from "../components/Chip";
import { ProjectCard } from "../components/ProjectCard";
import { SearchBar } from "../components/SearchBar";
import { Stepper } from "../components/Stepper";
import {
  activeFilterList,
  emptyFilters,
  filterGroups,
  filtersFromParams,
  filtersToParams,
  optionLabel,
  quickFixes,
  removeFilter,
  runSearch,
  sortProjects,
  toggleFilter,
  type SortKey,
} from "../data/filters";
import { projectBySlug, projects } from "../data/projects";
import type { FilterGroupId, Filters } from "../data/types";
import { MAX_COMPARE, useApp } from "../state/AppState";
import { plural, rememberSearch } from "../lib/util";
import s from "./Search.module.css";

const SORTS: { id: SortKey; label: string }[] = [
  { id: "best", label: "Best match for your brief" },
  { id: "newest", label: "Newest first" },
  { id: "name", label: "Name (A–Z)" },
];

export function Search() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { compare, toggleCompare } = useApp();

  const q = params.get("q") ?? "";
  const sort = (params.get("sort") as SortKey) || "best";
  const filters = useMemo(() => filtersFromParams(params), [params]);
  const results = useMemo(() => sortProjects(runSearch(q, filters), sort), [q, filters, sort]);
  const active = activeFilterList(filters);

  useEffect(() => {
    rememberSearch(location.pathname + location.search);
  }, [location]);

  const update = (nextFilters: Filters, nextQ = q, nextSort = sort) => {
    const p = filtersToParams(nextFilters, nextQ);
    if (nextSort !== "best") p.set("sort", nextSort);
    setParams(p, { replace: true });
  };

  const onToggle = (group: FilterGroupId, id: string) => update(toggleFilter(filters, group, id));
  const clearAll = () => update(emptyFilters());

  const compareProjects = compare.map(projectBySlug).filter(Boolean);
  const remaining = MAX_COMPARE - compare.length;

  return (
    <div className="page">
      <Stepper current={2} />

      <div className={s.searchRow}>
        <SearchBar
          initial={q}
          placeholder="Describe your idea, e.g. “passive cooling apartments in cold climates”"
          onSearch={(next) => update(filters, next)}
        />
        <label className={s.sort}>
          <span className="t-small c-muted">Sort:</span>
          <select
            className={`t-body-md ${s.sortSelect}`}
            value={sort}
            onChange={(e) => update(filters, q, e.target.value as SortKey)}
          >
            {SORTS.map((o) => (
              <option key={o.id} value={o.id}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className={s.body}>
        <aside className={`card ${s.filters}`} aria-label="Filters">
          <div className={s.filtersHead}>
            <img src={filtersIcon} width={18} height={18} alt="" className="icon-ink" />
            <h2 className="t-h3">Filters</h2>
          </div>
          {filterGroups.map((g) => (
            <fieldset key={g.id} className={s.group}>
              <legend className="t-label c-muted">{g.label}</legend>
              {g.options.map((o) => {
                const checked = filters[g.id].includes(o.id);
                // How many results there would be with this option ticked
                const n = checked ? results.length : runSearch(q, toggleFilter(filters, g.id, o.id)).length;
                return (
                  <Checkbox key={o.id} checked={checked} onChange={() => onToggle(g.id, o.id)}>
                    {o.label} <span className="c-muted">({n})</span>
                  </Checkbox>
                );
              })}
            </fieldset>
          ))}
        </aside>

        <div className={s.main}>
          {active.length > 0 && (
            <div className={s.activeRow}>
              {active.map(({ group, id }) => (
                <RemovableChip
                  key={`${group}-${id}`}
                  label={optionLabel(group, id)}
                  onRemove={() => update(removeFilter(filters, group, id))}
                >
                  {optionLabel(group, id)}
                </RemovableChip>
              ))}
              <button type="button" className="link-btn" onClick={clearAll}>
                Clear all
              </button>
            </div>
          )}

          {results.length === 0 ? (
            <EmptyState q={q} filters={filters} onApply={update} onClear={clearAll} />
          ) : (
            <>
              <div className={s.count}>
                <h1 className="t-h2">{plural(results.length, "precedent")}</h1>
                <p className="t-body c-muted">
                  {active.length ? "match your filters" : q ? "match your search" : "in the library"} (out of{" "}
                  {projects.length} in this demo)
                </p>
              </div>
              <div className={s.grid}>
                {results.map((p) => {
                  const inCompare = compare.includes(p.slug);
                  return (
                    <div key={p.slug} className={s.result}>
                      <ProjectCard project={p} highlight={inCompare ? "primary" : undefined} />
                      <Checkbox
                        className={s.compareToggle}
                        checked={inCompare}
                        onChange={() => toggleCompare(p.slug)}
                        tone={inCompare ? "primary" : "muted"}
                      >
                        {inCompare ? "Added to compare" : "Add to compare"}
                      </Checkbox>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {compare.length > 0 && (
            <div className={s.tray} role="region" aria-label="Compare tray">
              <div className={s.trayText}>
                <p className="t-body-md">
                  {plural(compare.length, "project")} selected to compare
                </p>
                <p className={`t-small ${s.trayNames}`}>
                  {compareProjects.map((p) => p!.name).join(", ")}
                  {remaining > 0 ? ` · you can add up to ${remaining} more` : " · that's the maximum"}
                </p>
              </div>
              <Button variant="accent" disabled={compare.length < 2} onClick={() => navigate("/compare")}>
                {compare.length < 2 ? "Pick one more to compare" : "Compare side by side"}
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function EmptyState({
  q,
  filters,
  onApply,
  onClear,
}: {
  q: string;
  filters: Filters;
  onApply: (f: Filters) => void;
  onClear: () => void;
}) {
  const fixes = quickFixes(q, filters);
  const active = activeFilterList(filters);
  const worst = fixes[0];

  return (
    <div className={`card ${s.empty}`}>
      <img src={emptyIllustration} width={160} height={120} alt="" />
      <h1 className="t-h2">
        {active.length ? `No precedents match all ${plural(active.length, "filter")}` : `No precedents match “${q}”`}
      </h1>
      <p className={`t-body c-muted ${s.emptyBody}`}>
        {worst
          ? `The ${optionLabel(worst.group, worst.id)} filter is the one cutting the most results. Try removing it, or search by idea instead of building name.`
          : "Try a broader description, or search by idea instead of building name."}
      </p>
      {(fixes.length > 0 || active.length > 0) && (
        <div className={s.fixes}>
          <p className="t-label c-accent">Quick fixes</p>
          <div className={s.fixButtons}>
            {fixes.slice(0, 2).map((f, i) => (
              <Button
                key={`${f.group}-${f.id}`}
                variant={i === 0 ? "primary" : "secondary"}
                onClick={() => onApply(removeFilter(filters, f.group, f.id))}
              >
                Remove “{optionLabel(f.group, f.id)}” ({plural(f.count, "result")})
              </Button>
            ))}
            {active.length > 0 && (
              <Button variant="ghost" onClick={onClear}>
                Clear all filters
              </Button>
            )}
          </div>
        </div>
      )}
      <p className={`t-small ${s.tip}`}>
        Tip: don't know the technical term? Describe it, e.g. “shared balconies that block snow”.
      </p>
    </div>
  );
}
