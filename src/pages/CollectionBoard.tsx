import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import checkToast from "../assets/icons/check-toast.svg";
import { Badge } from "../components/Badge";
import { Button } from "../components/Button";
import { Chip } from "../components/Chip";
import { ProjectCard } from "../components/ProjectCard";
import { Stepper } from "../components/Stepper";
import { citation, projectBySlug } from "../data/projects";
import type { Project } from "../data/types";
import { useApp } from "../state/AppState";
import { copyText, lastSearch, plural } from "../lib/util";
import { NotFound } from "./NotFound";
import { MiroModal } from "./modals/MiroModal";
import s from "./CollectionBoard.module.css";

function timeAgo(ts: number): string {
  const mins = Math.round((Date.now() - ts) / 60000);
  if (mins < 2) return "just now";
  if (mins < 60) return `${mins} minutes ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return plural(hours, "hour") + " ago";
  const days = Math.round(hours / 24);
  return plural(days, "day") + " ago";
}

export function CollectionBoard() {
  const { id = "" } = useParams();
  const { collections, lastSaved, undoLastSave, dismissLastSaved, showToast } = useApp();
  const [tag, setTag] = useState<string | null>(null);
  const [miroOpen, setMiroOpen] = useState(false);

  const collection = collections.find((c) => c.id === id);

  // Hide the "saved" banner once the user leaves the collections area.
  useEffect(
    () => () => {
      if (!window.location.pathname.startsWith("/collections")) dismissLastSaved();
    },
    [dismissLastSaved],
  );

  useEffect(() => setTag(null), [id]);

  const items = useMemo(
    () =>
      (collection?.items ?? [])
        .map((i) => ({ ...i, project: projectBySlug(i.slug) }))
        .filter((i): i is typeof i & { project: Project } => !!i.project),
    [collection],
  );

  const tagCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const i of items) for (const t of i.tags) counts.set(t, (counts.get(t) ?? 0) + 1);
    return [...counts.entries()].sort((a, b) => b[1] - a[1]);
  }, [items]);

  if (!collection) return <NotFound />;

  const visible = tag ? items.filter((i) => i.tags.includes(tag)) : items;
  const newest = items.reduce((max, i) => Math.max(max, i.savedAt), 0);
  const justSaved = lastSaved && lastSaved.collectionId === collection.id ? lastSaved : null;
  const justSavedProject = justSaved ? projectBySlug(justSaved.slug) : undefined;
  const others = collections.filter((c) => c.id !== collection.id);

  const copyAll = async () => {
    const text = items.map((i) => citation(i.project)).join("\n\n");
    if (await copyText(text)) showToast(`Copied ${plural(items.length, "citation")} to your clipboard.`);
  };

  return (
    <div className="page">
      {justSavedProject && (
        <div className={s.saved} role="status">
          <img src={checkToast} width={20} height={20} alt="" />
          <p className={`t-body-md ${s.savedText}`}>
            {justSavedProject.name} was saved to {collection.name} with its citation.
          </p>
          <button type="button" className={`t-body-md ${s.undo}`} onClick={undoLastSave}>
            Undo
          </button>
        </div>
      )}

      <Stepper current={4} />

      <header className={s.header}>
        <div className={s.titleBlock}>
          <h1 className="t-h1">{collection.name}</h1>
          <p className={`t-body c-muted ${s.meta}`}>
            {plural(items.length, "precedent")}
            {items.length > 0 && <>&nbsp;&nbsp;·&nbsp;&nbsp;updated {timeAgo(newest)}</>}
            &nbsp;&nbsp;·&nbsp;&nbsp;{items.length} of {items.length} citations ready
          </p>
          {others.length > 0 && (
            <p className="t-small c-muted">
              Other collections:{" "}
              {others.map((c, i) => (
                <span key={c.id}>
                  {i > 0 && ", "}
                  <Link to={`/collections/${c.id}`} className={s.otherLink}>
                    {c.name} ({c.items.length})
                  </Link>
                </span>
              ))}
            </p>
          )}
        </div>
        <div className={s.actions}>
          <Button variant="secondary" onClick={copyAll} disabled={!items.length}>
            Copy all citations
          </Button>
          <Button
            variant="secondary"
            disabled={!items.length}
            onClick={() => showToast("Google Docs export isn't connected in this prototype yet.")}
          >
            Export to Google Docs
          </Button>
          <Button onClick={() => setMiroOpen(true)} disabled={!items.length}>
            Export to Miro
          </Button>
        </div>
      </header>

      {items.length === 0 ? (
        <div className={`card ${s.empty}`}>
          <h2 className="t-h2">This collection is empty</h2>
          <p className="t-body c-muted">Open any precedent and press “Save to collection” to add it here.</p>
          <Button to={lastSearch()}>Find precedents</Button>
        </div>
      ) : (
        <>
          {tagCounts.length > 0 && (
            <div className={s.tags} role="group" aria-label="Filter by tag">
              <Chip selected={tag === null} onClick={() => setTag(null)}>
                All ({items.length})
              </Chip>
              {tagCounts.map(([t, n]) => (
                <Chip key={t} selected={tag === t} onClick={() => setTag(tag === t ? null : t)}>
                  {t} ({n})
                </Chip>
              ))}
            </div>
          )}

          <div className={s.grid}>
            {visible.map(({ project: p, note, slug }) => {
              const isNew = justSaved?.slug === slug;
              return (
                <div key={slug} className={s.item}>
                  <ProjectCard
                    project={p}
                    subtitle={`${p.architect} · ${p.city}`}
                    highlight={isNew ? "success" : undefined}
                    badges={
                      <>
                        {p.drawings.plans && <Badge tone="primary">Plans</Badge>}
                        {p.drawings.sections && <Badge tone="primary">Sections</Badge>}
                        {isNew ? <Badge tone="accent">New</Badge> : p.cad ? <Badge tone="accent">CAD</Badge> : null}
                        {note && <Badge>Note</Badge>}
                      </>
                    }
                  />
                  {note && <p className={`t-small c-muted ${s.note}`}>“{note}”</p>}
                </div>
              );
            })}
          </div>
        </>
      )}

      <MiroModal open={miroOpen} onClose={() => setMiroOpen(false)} collection={collection} count={items.length} />
    </div>
  );
}
