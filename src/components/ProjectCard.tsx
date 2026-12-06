import type { CSSProperties, ReactNode } from "react";
import { Link } from "react-router-dom";
import noteIcon from "../assets/icons/doc.svg";
import { has2dDrawings, has3dModel, typeLabels } from "../data/projects";
import type { Project } from "../data/types";
import { Badge } from "./Badge";
import { Photo } from "./Photo";
import s from "./ProjectCard.module.css";

interface ProjectCardProps {
  project: Project;
  subtitle?: string;
  highlight?: "primary" | "success";
  badges?: ReactNode;
  /** "collection" = the saved-card layout: lines for architect and place, 2D/3D tags top right, note icon */
  variant?: "default" | "collection";
  note?: string;
  isNew?: boolean;
}

export function defaultBadges(p: Project) {
  return (
    <>
      {p.drawings.plans && <Badge tone="primary">Plans</Badge>}
      {p.drawings.sections && <Badge tone="primary">Sections</Badge>}
      {p.free ? <Badge tone="success">Free</Badge> : p.cad ? <Badge tone="accent">CAD · Pro</Badge> : null}
    </>
  );
}

/** Colour-coded project type, e.g. a blue dot + "Mid-rise housing". */
export function TypeTag({ project }: { project: Project }) {
  const style = { "--type": `var(--type-${project.type})` } as CSSProperties;
  return (
    <span className={`t-label ${s.type}`} style={style}>
      <span className={s.typeDot} aria-hidden />
      {typeLabels[project.type]}
    </span>
  );
}

export function ProjectCard({ project, subtitle, highlight, badges, variant = "default", note, isNew }: ProjectCardProps) {
  const p = project;
  const style = { "--type": `var(--type-${p.type})` } as CSSProperties;
  const className = [s.card, highlight === "primary" ? s.primary : "", highlight === "success" ? s.success : ""].join(" ");

  if (variant === "collection") {
    return (
      <Link to={`/p/${p.slug}`} className={className} style={style}>
        <Photo project={p} height={200} />
        <div className={`${s.body} ${s.collectionBody}`}>
          <div className={s.collectionTop}>
            <div className={s.collectionText}>
              <TypeTag project={p} />
              <p className="t-h3">{p.name}</p>
              <p className="t-small c-muted">{p.architect}</p>
              <p className="t-small c-muted">
                {p.city}, {p.country}
              </p>
            </div>
            <div className={s.kinds}>
              {has2dDrawings(p) && <Badge tone="primary">2D drawings</Badge>}
              {has3dModel(p) && <Badge tone="accent">3D model</Badge>}
              {isNew && <Badge tone="success">New</Badge>}
            </div>
          </div>
          {note && (
            <img
              src={noteIcon}
              width={22}
              height={22}
              className={s.noteIcon}
              alt="Has a personal note"
              title="You wrote a note on this project"
            />
          )}
        </div>
      </Link>
    );
  }

  return (
    <Link to={`/p/${p.slug}`} className={className} style={style}>
      <Photo project={p} height={200} />
      <div className={s.body}>
        <TypeTag project={p} />
        <p className="t-h3">{p.name}</p>
        <p className="t-small c-muted">{subtitle ?? `${p.architect} · ${p.city}, ${p.countryCode} · ${p.year}`}</p>
        <div className={s.tags}>{badges ?? defaultBadges(p)}</div>
      </div>
    </Link>
  );
}
