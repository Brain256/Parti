import type { ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import docIcon from "../assets/icons/doc-lg.svg";
import { Button } from "../components/Button";
import { Chip } from "../components/Chip";
import { Drawing } from "../components/Drawing";
import { Photo } from "../components/Photo";
import { SearchBar } from "../components/SearchBar";
import { searchHref } from "../data/filters";
import { projectBySlug, projects } from "../data/projects";
import type { Project } from "../data/types";
import { ProjectCard } from "../components/ProjectCard";
import s from "./Home.module.css";

const popular = [
  { label: "Cold climate", href: searchHref({ climate: ["cold"] }) },
  { label: "Mid-rise housing", href: searchHref({ type: ["mid-rise"] }) },
  { label: "Mass timber", href: searchHref({ structure: ["mass-timber"] }) },
  { label: "Has CAD files", href: searchHref({ inc: ["cad"] }) },
];

const values = [
  {
    title: "Drawings first",
    body: "Plans, sections and details are labelled on every project, so you can see how it's built.",
  },
  {
    title: "Filters for your site",
    body: "Filter by climate zone, region, structure and material, not just by building name.",
  },
  {
    title: "Saves to Miro, cited",
    body: "Send precedents to Miro or Docs with full-quality images and the citation filled in.",
  },
];

const featuredSlugs = ["birchline-commons", "lakeview-timber-flats", "harbour-steps", "elm-lane-rowhouses"];
const featured = featuredSlugs.map((slug) => projects.find((p) => p.slug === slug)).filter((p): p is Project => !!p);

/** A collage photo with a label naming the building and architect. */
function Tile({ project, label, children }: { project: Project; label: string; children: ReactNode }) {
  return (
    <Link to={`/p/${project.slug}`} className={s.tile}>
      {children}
      <span className={`t-small ${s.tileLabel}`}>{label}</span>
    </Link>
  );
}

export function Home() {
  const navigate = useNavigate();
  const elm = projectBySlug("elm-lane-rowhouses")!;
  const kettle = projectBySlug("kettle-yard-housing")!;
  const lakeview = projectBySlug("lakeview-timber-flats")!;

  return (
    <div className={`page ${s.home}`}>
      <section className={s.hero}>
        <div className={s.copy}>
          <div className={s.titleBlock}>
            <p className="t-label c-accent">Precedent research for architecture students</p>
            <h1 className={`t-display ${s.wordmark}`}>Parti</h1>
            <p className={s.tagline}>Precedents that follow form and function.</p>
            <p className={s.lead}>
              Search by climate, structure and material. Every project shows its plans and sections, explains the design
              decisions, and saves to your Miro board with the citation attached.
            </p>
          </div>
          <SearchBar
            placeholder="Describe your idea, e.g. “passive cooling apartments in cold climates”"
            onSearch={(q) => navigate(searchHref({}, q))}
          />
          <div className={s.popular}>
            <span className="t-body c-muted">Popular:</span>
            {popular.map((p) => (
              <Chip key={p.label} onClick={() => navigate(p.href)}>
                {p.label}
              </Chip>
            ))}
          </div>
          <div className={s.cta}>
            <img src={docIcon} width={22} height={22} alt="" />
            <div className={s.ctaText}>
              <p className="t-h3">Not sure where to start?</p>
              <p className="t-body c-muted">
                Paste your assignment brief and we'll pull out the requirements and suggest what to search for.
              </p>
            </div>
            <Button to="/brief">Break down my brief</Button>
          </div>
        </div>

        <div className={s.collage}>
          <div className={s.row}>
            <Tile project={elm} label={`${elm.name} · ${elm.architect}`}>
              <Photo project={elm} width={260} height={300} radius={16} position="left 89%" eager />
            </Tile>
            <div className={s.col}>
              <Tile project={kettle} label={`${kettle.name} · ${kettle.architect}`}>
                <Photo project={kettle} width={220} height={142} radius={16} eager />
              </Tile>
              <div className={s.drawingTile}>
                <Drawing kind="plan" height={142} radius={16} />
                <span className={`t-small ${s.tileLabel}`}>Typical plan · Birchline Commons</span>
              </div>
            </div>
          </div>
          <Tile project={lakeview} label={`${lakeview.name} · ${lakeview.architect}`}>
            <Photo project={lakeview} width={496} height={150} radius={16} position="left 81%" eager />
          </Tile>
        </div>
      </section>

      <section className={s.values}>
        {values.map((v) => (
          <div key={v.title} className={`card ${s.value}`}>
            <h2 className="t-h3">{v.title}</h2>
            <p className="t-body c-muted">{v.body}</p>
          </div>
        ))}
      </section>

      <section className={s.featured} aria-labelledby="featured-title">
        <div className={s.featuredHead}>
          <div>
            <h2 id="featured-title" className="t-h1">
              Featured precedents
            </h2>
            <p className="t-body c-muted">Picked by the Parti editors this week. Colours show the building type.</p>
          </div>
          <Button variant="secondary" to="/search">
            See all precedents
          </Button>
        </div>
        <div className={s.featuredGrid}>
          {featured.map((p) => (
            <ProjectCard key={p.slug} project={p} />
          ))}
        </div>
      </section>
    </div>
  );
}
