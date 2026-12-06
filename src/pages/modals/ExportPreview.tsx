import { citation, projectBySlug } from "../../data/projects";
import type { Collection, Project } from "../../data/types";
import s from "./ExportPreview.module.css";

interface Group {
  tag: string;
  items: { project: Project; note?: string }[];
}

/** Each precedent goes under its first tag, so the export has one frame (Miro) or heading (Docs) per tag. */
function groupByTag(collection: Collection): Group[] {
  const groups = new Map<string, Group>();
  for (const item of collection.items) {
    const project = projectBySlug(item.slug);
    if (!project) continue;
    const tag = item.tags[0] ?? "Untagged";
    if (!groups.has(tag)) groups.set(tag, { tag, items: [] });
    groups.get(tag)!.items.push({ project, note: item.note });
  }
  return [...groups.values()];
}

/** A small picture of how the collection will be laid out on a Miro board. */
export function MiroBoardPreview({ collection }: { collection: Collection }) {
  const groups = groupByTag(collection);
  return (
    <div className={s.board} aria-label="Preview of the Miro board layout">
      <p className={`t-label ${s.boardTitle}`}>{collection.name}</p>
      <div className={s.frames}>
        {groups.map((g) => (
          <div key={g.tag} className={s.frame}>
            <p className={`t-label ${s.frameTitle}`}>{g.tag}</p>
            <div className={s.frameCards}>
              {g.items.map(({ project, note }) => (
                <div key={project.slug} className={s.mini}>
                  <img src={project.photo} alt="" className={s.miniPhoto} />
                  <span className={s.miniName}>{project.name}</span>
                  {note && <span className={s.sticky}>{note}</span>}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <p className={`t-small c-muted ${s.caption}`}>
        One frame per tag. Each card holds the photo, plan, section and citation; your notes become sticky notes.
      </p>
    </div>
  );
}

/** A small picture of the Google Doc the export creates. */
export function DocsPreview({ collection }: { collection: Collection }) {
  const groups = groupByTag(collection);
  return (
    <div className={s.page} aria-label="Preview of the Google Doc">
      <p className={s.docTitle}>{collection.name}: precedent study</p>
      {groups.map((g) => (
        <div key={g.tag} className={s.docSection}>
          <p className={s.docHeading}>{g.tag}</p>
          {g.items.map(({ project, note }) => (
            <div key={project.slug} className={s.docEntry}>
              <img src={project.photo} alt="" className={s.docPhoto} />
              <div className={s.docText}>
                <p className={s.docName}>{project.name}</p>
                <p className={s.docLine}>
                  {project.architect}, {project.city} · {project.year}
                </p>
                {note && <p className={s.docNote}>Note: {note}</p>}
                <p className={s.docCite}>{citation(project)}</p>
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
