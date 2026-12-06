import { useState, type ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import plusIcon from "../assets/icons/plus-lg.svg";
import diffDot from "../assets/icons/diff-dot.svg";
import { Badge } from "../components/Badge";
import { Button } from "../components/Button";
import { Chip } from "../components/Chip";
import { Drawing } from "../components/Drawing";
import { Photo } from "../components/Photo";
import { Stepper } from "../components/Stepper";
import { projectBySlug } from "../data/projects";
import type { Project } from "../data/types";
import { MAX_COMPARE, useApp } from "../state/AppState";
import { lastSearch, plural } from "../lib/util";
import s from "./Compare.module.css";

interface RowDef {
  label: string;
  /** Rows describing design approaches are highlighted when the projects differ. */
  approach?: boolean;
  value: (p: Project) => string;
  render?: (p: Project) => ReactNode;
}

const drawingsText = (p: Project) =>
  [p.drawings.plans && "Plans", p.drawings.sections && "Sections", p.drawings.details && "Details"]
    .filter(Boolean)
    .join(" · ") || "None";

const rows: RowDef[] = [
  { label: "Climate", value: (p) => `${p.climateZone}: ${p.climateNote}` },
  { label: "Year", value: (p) => String(p.year) },
  { label: "Storeys / units", value: (p) => `${p.storeys} storeys · ${p.units} units` },
  { label: "Floor area", value: (p) => p.floorArea },
  { label: "Structure", approach: true, value: (p) => p.structureDetail },
  { label: "Passive strategy", approach: true, value: (p) => p.passiveStrategy },
  { label: "Circulation", approach: true, value: (p) => p.circulation },
  { label: "Main materials", value: (p) => p.materials.slice(0, 3).map((m) => m.name).join(", ") },
  {
    label: "Typical plan (1:200)",
    value: (p) => (p.drawings.plans ? "plan" : "none"),
    render: (p) =>
      p.drawings.plans ? (
        <div className={s.plan}>
          <Drawing kind="plan" height={150} radius={8} scale />
        </div>
      ) : (
        <span className="t-small c-muted">No plan drawing yet</span>
      ),
  },
  { label: "Drawings available", value: drawingsText },
  {
    label: "Matches your brief",
    value: (p) => String(p.fit.filter((f) => f.ok).length),
    render: (p) => {
      const n = p.fit.filter((f) => f.ok).length;
      const missing = p.fit.filter((f) => !f.ok);
      return (
        <div className={s.fitCell}>
          <Badge tone={n >= 4 ? "success" : "neutral"}>{`${n} of ${p.fit.length}`}</Badge>
          {missing.map((f) => (
            <span key={f.label} className="t-small c-muted">
              Missing: {f.label}
            </span>
          ))}
        </div>
      );
    },
  },
];

export function Compare() {
  const { compare, removeCompare, collections, saveToCollection, showToast } = useApp();
  const navigate = useNavigate();
  const [highlight, setHighlight] = useState(true);
  const list = compare.map(projectBySlug).filter((p): p is Project => !!p);
  const canAdd = list.length < MAX_COMPARE;

  if (list.length === 0) {
    return (
      <div className="page">
        <Stepper current={3} />
        <div className={`card ${s.empty}`}>
          <h1 className="t-h2">Nothing to compare yet</h1>
          <p className="t-body c-muted">
            Tick “Add to compare” on up to {MAX_COMPARE} search results to see them side by side.
          </p>
          <Button to={lastSearch()}>Go to search</Button>
        </div>
      </div>
    );
  }

  const saveAll = () => {
    const target = collections[0];
    if (!target) return;
    for (const p of list) {
      const existing = target.items.find((i) => i.slug === p.slug);
      saveToCollection(p.slug, target.id, existing?.tags ?? [], existing?.note);
    }
    showToast(`${plural(list.length, "precedent")} saved to ${target.name}.`);
    navigate(`/collections/${target.id}`);
  };

  const cols = `var(--label-col) repeat(${list.length}, minmax(0, 343px))${canAdd ? " minmax(0, 1fr)" : ""}`;

  return (
    <div className="page">
      <Stepper current={3} />
      <header className={s.header}>
        <div className={s.titleBlock}>
          <h1 className="t-h1">Compare {plural(list.length, "precedent")}</h1>
          <p className="t-body c-muted">
            {list.length > 1
              ? `Rows marked in blue are where ${list.length === 2 ? "the two" : "these"} projects take different approaches.`
              : "Add another project to see where they differ."}
          </p>
        </div>
        <div className={s.actions}>
          <Chip selected={highlight} onClick={() => setHighlight((h) => !h)}>
            {highlight ? "✓  Highlight differences" : "Highlight differences"}
          </Chip>
          <Button onClick={saveAll}>{list.length === 2 ? "Save both to collection" : "Save all to collection"}</Button>
        </div>
      </header>

      <div className={`card ${s.tableWrap}`}>
        <div className={s.table} role="table" aria-label="Project comparison">
          <div className={s.row} role="row" style={{ gridTemplateColumns: cols }}>
            <div className={`${s.labelCell} ${s.headLabel}`} role="columnheader">
              <span className="t-label c-muted">Project</span>
            </div>
            {list.map((p) => (
              <div key={p.slug} className={`${s.cell} ${s.headCell}`} role="columnheader">
                <Link to={`/p/${p.slug}`} className={s.headLink}>
                  <Photo project={p} height={150} radius={10} />
                </Link>
                <div className={s.nameRow}>
                  <Link to={`/p/${p.slug}`} className="t-h3">
                    {p.name}
                  </Link>
                  <button type="button" className={`t-small ${s.remove}`} onClick={() => removeCompare(p.slug)}>
                    Remove
                  </button>
                </div>
                <p className="t-small c-muted">
                  {p.architect} · {p.city}, {p.countryCode}
                </p>
              </div>
            ))}
            {canAdd && (
              <div className={`${s.cell} ${s.addCell}`}>
                <Link to={lastSearch()} className={s.addBox}>
                  <img src={plusIcon} width={24} height={24} alt="" />
                  <span className="t-body-md c-primary">Add a project</span>
                  <span className="t-small c-muted">Up to {MAX_COMPARE} side by side</span>
                </Link>
              </div>
            )}
          </div>

          {rows.map((r) => {
            const values = list.map(r.value);
            const differs = list.length > 1 && new Set(values).size > 1;
            const marked = highlight && r.approach && differs;
            return (
              <div
                key={r.label}
                className={`${s.row} ${s.bodyRow} ${marked ? s.marked : ""}`}
                role="row"
                style={{ gridTemplateColumns: cols }}
              >
                <div className={s.labelCell} role="rowheader">
                  {marked && <img src={diffDot} width={10} height={10} alt="Differs:" />}
                  <span className={s.rowLabel}>{r.label}</span>
                </div>
                {list.map((p) => (
                  <div key={p.slug} className={s.cell} role="cell">
                    {r.render ? r.render(p) : <span className="t-body">{r.value(p)}</span>}
                  </div>
                ))}
                {canAdd && <div className={s.cell} aria-hidden />}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
