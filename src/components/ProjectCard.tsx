import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import type { Project } from "../data/types";
import { Badge } from "./Badge";
import { Photo } from "./Photo";
import s from "./ProjectCard.module.css";

interface ProjectCardProps {
  project: Project;
  subtitle?: string;
  highlight?: "primary" | "success";
  badges?: ReactNode;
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

export function ProjectCard({ project, subtitle, highlight, badges }: ProjectCardProps) {
  return (
    <Link
      to={`/p/${project.slug}`}
      className={[s.card, highlight === "primary" ? s.primary : "", highlight === "success" ? s.success : ""].join(" ")}
    >
      <Photo project={project} height={200} />
      <div className={s.body}>
        <p className="t-h3">{project.name}</p>
        <p className="t-small c-muted">
          {subtitle ?? `${project.architect} · ${project.city}, ${project.countryCode} · ${project.year}`}
        </p>
        <div className={s.tags}>{badges ?? defaultBadges(project)}</div>
      </div>
    </Link>
  );
}
