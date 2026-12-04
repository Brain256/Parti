import { useNavigate } from "react-router-dom";
import docIcon from "../assets/icons/doc-lg.svg";
import { Button } from "../components/Button";
import { Chip } from "../components/Chip";
import { Drawing } from "../components/Drawing";
import { Photo } from "../components/Photo";
import { SearchBar } from "../components/SearchBar";
import { searchHref } from "../data/filters";
import { projectBySlug } from "../data/projects";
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

export function Home() {
  const navigate = useNavigate();
  const elm = projectBySlug("elm-lane-rowhouses")!;
  const kettle = projectBySlug("kettle-yard-housing")!;
  const lakeview = projectBySlug("lakeview-timber-flats")!;

  return (
    <div className={`page ${s.home}`}>
      <section className={s.hero}>
        <div className={s.copy}>
          <p className="t-label c-accent">Precedent research for architecture students</p>
          <h1 className="t-display">Find precedents that show how buildings work, not just how they look.</h1>
          <p className="t-body c-muted">
            Search by climate, structure and material. Every project shows its plans and sections, explains the design
            decisions, and saves to your Miro board with the citation attached.
          </p>
          <SearchBar
            placeholder="Describe your idea, e.g. “passive cooling apartments in cold climates”"
            onSearch={(q) => navigate(searchHref({}, q))}
          />
          <div className={s.popular}>
            <span className="t-small c-muted">Popular:</span>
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
              <p className="t-small c-muted">
                Paste your assignment brief and we'll pull out the requirements and suggest what to search for.
              </p>
            </div>
            <Button to="/brief">Break down my brief</Button>
          </div>
        </div>

        <div className={s.collage} aria-hidden>
          <div className={s.row}>
            <Photo project={elm} width={260} height={300} radius={16} position="left 89%" eager />
            <div className={s.col}>
              <Photo project={kettle} width={220} height={142} radius={16} eager />
              <div className={s.drawingTile}>
                <Drawing kind="plan" height={142} radius={16} />
              </div>
            </div>
          </div>
          <Photo project={lakeview} width={496} height={150} radius={16} position="left 81%" eager />
        </div>
      </section>

      <section className={s.values}>
        {values.map((v) => (
          <div key={v.title} className={`card ${s.value}`}>
            <h2 className="t-h3">{v.title}</h2>
            <p className="t-small c-muted">{v.body}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
