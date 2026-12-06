import { lazy, Suspense, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import backIcon from "../assets/icons/back.svg";
import bulbIcon from "../assets/icons/bulb.svg";
import checkSm from "../assets/icons/check-sm.svg";
import xIcon from "../assets/icons/x.svg";
import { Badge } from "../components/Badge";
import { Button } from "../components/Button";
import { Chip } from "../components/Chip";
import { Drawing } from "../components/Drawing";
import { Photo } from "../components/Photo";
import { massing } from "../data/massing";
import { citation, projectBySlug, similarProjects } from "../data/projects";
import { CadFileList } from "../components/CadFileList";
import { ProjectCard, TypeTag } from "../components/ProjectCard";
import { useApp } from "../state/AppState";
import { copyText, lastSearch } from "../lib/util";
import { NotFound } from "./NotFound";
import { PaywallModal } from "./modals/PaywallModal";
import { SaveModal } from "./modals/SaveModal";
import s from "./ProjectDetail.module.css";

type Tab = "drawings" | "model" | "photos" | "materials" | "site";

/** Isometric cube, used to mark the 3D model. */
function CubeIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinejoin="round" aria-hidden>
      <path d="M12 2.8 20 7.4v9.2l-8 4.6-8-4.6V7.4z" />
      <path d="M4 7.4 12 12l8-4.6M12 12v9.2" />
    </svg>
  );
}

// The 3D viewer (and the three.js library) only downloads when someone opens the 3D tab.
const MassingViewer = lazy(() => import("../components/MassingViewer"));

export function ProjectDetail() {
  const { slug = "" } = useParams();
  const project = projectBySlug(slug);
  const { compare, toggleCompare, plan, showToast } = useApp();
  const [tab, setTab] = useState<Tab>("drawings");
  const [paywallOpen, setPaywallOpen] = useState(false);
  const [saveOpen, setSaveOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const tabsRef = useRef<HTMLDivElement>(null);

  if (!project) return <NotFound />;

  const p = project;
  const back = lastSearch();
  const backQuery = new URLSearchParams(back.split("?")[1] ?? "").get("q");
  const inCompare = compare.includes(p.slug);
  const drawingCount = [p.drawings.plans, p.drawings.sections, p.drawings.details].filter(Boolean).length * 2;
  const fitCount = p.fit.filter((f) => f.ok).length;

  const onDownloadCad = () => {
    if (!p.cad) return;
    if (plan === "free") setPaywallOpen(true);
    else showToast(`Preparing DWG and Rhino files for ${p.name}… (downloads are simulated in this prototype)`);
  };

  const open3d = () => {
    setTab("model");
    // wait for the 3D tab to render, then bring it into view
    requestAnimationFrame(() => tabsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  const onCopy = async () => {
    if (await copyText(citation(p))) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className={`page ${s.page}`}>
      <div className={s.breadcrumb}>
        <Link to={back} className={s.back}>
          <img src={backIcon} width={18} height={18} alt="" />
          <span className="link-btn">Back to results</span>
        </Link>
        <p className={`t-small c-muted ${s.trail}`}>
          Search&nbsp;&nbsp;/&nbsp;&nbsp;{backQuery || "all precedents"}&nbsp;&nbsp;/&nbsp;&nbsp;{p.name}
        </p>
      </div>

      <header className={s.header}>
        <div className={s.titleBlock}>
          <TypeTag project={p} />
          <h1 className="t-h1">{p.name}</h1>
          <dl className={s.metaList}>
            <div>
              <dt className="t-label c-muted">Architect</dt>
              <dd className="t-body-md">{p.architect}</dd>
            </div>
            <div>
              <dt className="t-label c-muted">Location</dt>
              <dd className="t-body-md">
                {p.city}, {p.country}
              </dd>
            </div>
            <div>
              <dt className="t-label c-muted">Year</dt>
              <dd className="t-body-md">{p.year}</dd>
            </div>
            <div>
              <dt className="t-label c-muted">Size</dt>
              <dd className="t-body-md">
                {p.storeys} storeys · {p.units} units
              </dd>
            </div>
          </dl>
          <div className={s.badges}>
            {p.drawings.plans && <Badge tone="primary">Plans</Badge>}
            {p.drawings.sections && <Badge tone="primary">Sections</Badge>}
            {p.drawings.details && <Badge tone="primary">Details</Badge>}
            {p.free && <Badge tone="success">Free to view</Badge>}
            {p.cad && <Badge tone="accent">CAD · Pro</Badge>}
          </div>
        </div>
        <div className={s.actions}>
          <Button variant="secondary" onClick={() => toggleCompare(p.slug)} aria-pressed={inCompare}>
            {inCompare ? "✓ Added to compare" : "Add to compare"}
          </Button>
          {p.cad ? (
            <Button variant="secondary" onClick={onDownloadCad}>
              Download CAD{plan === "free" ? "  🔒" : ""}
            </Button>
          ) : (
            <Button variant="secondary" disabled title="No CAD files for this project">
              No CAD files
            </Button>
          )}
          <Button onClick={() => setSaveOpen(true)}>Save to collection</Button>
        </div>
      </header>

      <div className={s.body}>
        <div className={s.main}>
          <div className={s.hero}>
            <Photo project={p} height={400} radius={16} eager />
            {massing[p.slug] && (
              <button type="button" className={s.view3d} onClick={open3d}>
                <CubeIcon size={20} />
                <span>Explore in 3D</span>
                <span className={s.view3dHint}>Free</span>
              </button>
            )}
          </div>
          <div ref={tabsRef} className={s.tabs} role="tablist" aria-label="Project content">
            <Chip role="tab" selected={tab === "drawings"} aria-selected={tab === "drawings"} onClick={() => setTab("drawings")}>
              Drawings ({drawingCount})
            </Chip>
            {massing[p.slug] && (
              <Chip role="tab" selected={tab === "model"} aria-selected={tab === "model"} onClick={() => setTab("model")} className={s.modelTab}>
                <CubeIcon size={16} />
                3D model
                <span className={s.newPill}>New</span>
              </Chip>
            )}
            <Chip role="tab" selected={tab === "photos"} aria-selected={tab === "photos"} onClick={() => setTab("photos")}>
              Photos (1)
            </Chip>
            <Chip role="tab" selected={tab === "materials"} aria-selected={tab === "materials"} onClick={() => setTab("materials")}>
              Materials &amp; details
            </Chip>
            <Chip role="tab" selected={tab === "site"} aria-selected={tab === "site"} onClick={() => setTab("site")}>
              Site &amp; climate
            </Chip>
          </div>

          <div role="tabpanel">
            {tab === "drawings" && (
              <div className={s.drawings}>
                {p.drawings.plans && (
                  <figure className={`card ${s.drawingCard}`}>
                    <Drawing kind="plan" height={260} radius={10} scale />
                    <figcaption className={s.caption}>
                      <div className={s.captionHead}>
                        <span className="t-h3">Typical floor plan</span>
                        <span className="t-small c-muted">1:200 · 300 dpi</span>
                      </div>
                      <p className="t-small c-muted">{p.planCaption}</p>
                    </figcaption>
                  </figure>
                )}
                {p.drawings.sections && (
                  <figure className={`card ${s.drawingCard}`}>
                    <Drawing kind="section" height={260} radius={10} scale />
                    <figcaption className={s.caption}>
                      <div className={s.captionHead}>
                        <span className="t-h3">Section A–A</span>
                        <span className="t-small c-muted">1:200 · 300 dpi</span>
                      </div>
                      <p className="t-small c-muted">{p.sectionCaption}</p>
                    </figcaption>
                  </figure>
                )}
                {!p.drawings.plans && !p.drawings.sections && (
                  <p className="t-body c-muted">Only detail drawings are available for this project.</p>
                )}
              </div>
            )}
            {tab === "model" && massing[p.slug] && (
              <figure className={`card ${s.drawingCard}`}>
                <Suspense fallback={<div className={s.modelLoading}>Loading 3D model…</div>}>
                  <MassingViewer slug={p.slug} label={p.name} />
                </Suspense>
                <figcaption className={s.caption}>
                  <div className={s.captionHead}>
                    <span className="t-h3">3D model</span>
                    <span className="t-small c-muted">Study model · free to view</span>
                  </div>
                  <p className="t-small c-muted">{massing[p.slug].caption}</p>
                </figcaption>
              </figure>
            )}
            {tab === "photos" && (
              <figure className={`card ${s.drawingCard}`}>
                <Photo project={p} height={480} radius={10} position="center" />
                <figcaption className={s.caption}>
                  <p className="t-small c-muted">
                    Exterior view. Photo © {p.architect}, {p.year}. More photos will be added as the library grows.
                  </p>
                </figcaption>
              </figure>
            )}
            {tab === "materials" && (
              <div className={`card ${s.listCard}`}>
                {p.materials.map((m) => (
                  <div key={m.name} className={s.listRow}>
                    <span className="t-body-md">{m.name}</span>
                    <span className="t-small c-muted">{m.note}</span>
                  </div>
                ))}
              </div>
            )}
            {tab === "site" && (
              <div className={`card ${s.listCard}`}>
                <div className={s.listRow}>
                  <span className="t-body-md">Climate zone</span>
                  <span className="t-small c-muted">
                    {p.climateZone}: {p.climateNote}
                  </span>
                </div>
                <div className={s.listRow}>
                  <span className="t-body-md">Location</span>
                  <span className="t-small c-muted">
                    {p.city}, {p.country}
                  </span>
                </div>
                <div className={s.listRow}>
                  <span className="t-body-md">Site</span>
                  <span className="t-small c-muted">{p.site}</span>
                </div>
                <div className={s.listRow}>
                  <span className="t-body-md">Passive strategy</span>
                  <span className="t-small c-muted">{p.passiveStrategy}</span>
                </div>
              </div>
            )}
          </div>
        </div>

        <aside className={s.sidebar}>
          <section className={s.why}>
            <div className={s.row8}>
              <img src={bulbIcon} width={20} height={20} alt="" />
              <h2 className="t-h3">Why the architects did it this way</h2>
            </div>
            <p className="t-small">{p.why}</p>
            <p className="t-small c-muted">From the architects' project statement, with notes added by the Parti editors.</p>
          </section>

          <section className={`card ${s.side}`}>
            <div className={s.sideHead}>
              <h2 className="t-h3">Matches your brief</h2>
              <Badge tone={fitCount >= 4 ? "success" : "neutral"}>
                {fitCount} of {p.fit.length}
              </Badge>
            </div>
            <ul className={s.fitList}>
              {p.fit.map((f) => (
                <li key={f.label} className={s.fit}>
                  <img src={f.ok ? checkSm : xIcon} width={16} height={16} alt={f.ok ? "Matches:" : "Doesn't match:"} />
                  <span className={`t-small ${f.ok ? "" : "c-muted"}`}>{f.label}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className={`card ${s.side}`}>
            <h2 className="t-h3">Key facts</h2>
            <div className={s.facts}>
              <Fact label="Structure" value={p.structureShort} />
              <Fact label="Storeys" value={String(p.storeys)} />
              <Fact label="Floor area" value={p.floorArea} />
              <Fact label="Units" value={String(p.units)} />
            </div>
          </section>

          {p.cadFiles && (
            <section className={`card ${s.side}`}>
              <div className={s.sideHead}>
                <h2 className="t-h3">Included CAD files</h2>
                <Badge tone="accent">Pro</Badge>
              </div>
              <CadFileList files={p.cadFiles} />
            </section>
          )}

          <section className={`card ${s.side}`}>
            <div className={s.sideHead}>
              <h2 className="t-h3">Citation (APA 7)</h2>
              <Button variant="ghost" onClick={onCopy}>
                {copied ? "Copied" : "Copy"}
              </Button>
            </div>
            <p className="t-small c-muted">{citation(p)}</p>
          </section>
        </aside>
      </div>

      <section className={s.similar} aria-labelledby="similar-title">
        <h2 id="similar-title" className="t-h2">
          Similar precedents
        </h2>
        <div className={s.similarGrid}>
          {similarProjects(p).map((q) => (
            <ProjectCard key={q.slug} project={q} />
          ))}
        </div>
      </section>

      <PaywallModal open={paywallOpen} onClose={() => setPaywallOpen(false)} project={p} />
      <SaveModal open={saveOpen} onClose={() => setSaveOpen(false)} project={p} />
    </div>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className={s.fact}>
      <span className="t-label c-muted">{label}</span>
      <span className="t-body-md">{value}</span>
    </div>
  );
}
