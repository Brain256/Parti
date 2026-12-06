import { useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import docIcon from "../assets/icons/doc.svg";
import sparkIcon from "../assets/icons/spark.svg";
import checkIcon from "../assets/icons/check-green.svg";
import xIcon from "../assets/icons/x.svg";
import arrowIcon from "../assets/icons/arrow.svg";
import { Badge } from "../components/Badge";
import { Button } from "../components/Button";
import { Stepper } from "../components/Stepper";
import { DEFAULT_BRIEF, DEFAULT_BRIEF_TITLE, analyseBrief, type Breakdown } from "../data/brief";
import { searchHref } from "../data/filters";
import { useApp } from "../state/AppState";
import { plural, wait } from "../lib/util";
import s from "./Brief.module.css";

const BRIEF_KEY = "parti:brief";

const SAMPLE_BRIEF = `${DEFAULT_BRIEF_TITLE}\n\n${DEFAULT_BRIEF}`;

/** The page starts empty (the "before" state) unless the student already broke down a brief. */
function loadBrief(): string {
  try {
    return localStorage.getItem(BRIEF_KEY) ?? "";
  } catch {
    return "";
  }
}

const previewRows = ["Building type", "Materials", "Strategy", "Site & climate", "Deliverables"];

export function Brief() {
  const navigate = useNavigate();
  const { showToast } = useApp();
  const [text, setText] = useState(loadBrief);
  const [analysed, setAnalysed] = useState(text);
  const [loading, setLoading] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  const breakdown: Breakdown | null = useMemo(() => (analysed.trim() ? analyseBrief(analysed) : null), [analysed]);
  const stale = text !== analysed;

  const run = async () => {
    if (!text.trim()) return;
    setLoading(true);
    await wait(700);
    setAnalysed(text);
    try {
      localStorage.setItem(BRIEF_KEY, text);
    } catch {
      /* ignore */
    }
    setLoading(false);
  };

  const clear = () => {
    setText("");
    setAnalysed("");
    try {
      localStorage.removeItem(BRIEF_KEY);
    } catch {
      /* ignore */
    }
  };

  const onPdf = (file: File | undefined) => {
    if (!file) return;
    showToast(`Got “${file.name}”. Reading PDFs isn't available in this prototype yet, so paste the text instead.`);
    if (fileInput.current) fileInput.current.value = "";
  };

  return (
    <div className={`page ${s.page}`}>
      <Stepper current={1} />
      <header className={s.header}>
        <h1 className="t-h1">Break down your assignment</h1>
        <p className="t-body c-muted">
          Paste your brief or upload the PDF. We'll list what it asks for and suggest precedent searches that match.
        </p>
      </header>

      <div className={s.columns}>
        <section className={`card ${s.panel}`} aria-labelledby="brief-title">
          <div className={s.head}>
            <h2 id="brief-title" className="t-h3">
              Your brief
            </h2>
            <Badge>ARCH 392 · Studio</Badge>
          </div>
          <label htmlFor="brief-text" className="visually-hidden">
            Assignment brief
          </label>
          <textarea
            id="brief-text"
            className={s.textarea}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste your assignment brief here…"
            rows={9}
          />
          <div className={s.uploadRow}>
            <button type="button" className={s.upload} onClick={() => fileInput.current?.click()}>
              <img src={docIcon} width={18} height={18} alt="" />
              <span className="link-btn">Or upload the brief as a PDF</span>
            </button>
            {!text && (
              <button type="button" className="link-btn" onClick={() => setText(SAMPLE_BRIEF)}>
                Try a sample brief
              </button>
            )}
          </div>
          <input
            ref={fileInput}
            type="file"
            accept="application/pdf"
            hidden
            onChange={(e) => onPdf(e.target.files?.[0])}
          />
          <div className={s.actions}>
            <Button variant="secondary" onClick={clear} disabled={!text}>
              Clear
            </Button>
            <Button onClick={run} disabled={!text.trim() || loading}>
              {loading ? "Reading your brief…" : "Break it down"}
            </Button>
          </div>
        </section>

        <section className={`card ${s.panel} ${s.breakdown}`} aria-labelledby="breakdown-title" aria-busy={loading}>
          <div className={s.titleRow}>
            <img src={sparkIcon} width={18} height={18} alt="" />
            <h2 id="breakdown-title" className="t-h3">
              What your brief is asking for
            </h2>
          </div>

          {!breakdown ? (
            <div className={s.before}>
              <p className="t-body c-muted">
                Paste a brief and press “Break it down”. We'll fill in these five things, then suggest searches.
              </p>
              <ul className={s.reqs}>
                {previewRows.map((r) => (
                  <li key={r} className={s.req}>
                    <span className={s.placeholderDot} aria-hidden />
                    <div className={s.placeholderText}>
                      <p className="t-label c-muted">{r}</p>
                      <span className={s.placeholderBar} aria-hidden />
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <div className={loading || stale ? s.dim : undefined}>
              {stale && !loading && (
                <p className={`t-small ${s.staleNote}`}>You've edited the brief. Press “Break it down” to update this list.</p>
              )}
              <ul className={s.reqs}>
                {breakdown.requirements.map((r) => (
                  <li key={r.key} className={s.req}>
                    <img src={r.found ? checkIcon : xIcon} width={18} height={18} alt={r.found ? "Found:" : "Missing:"} />
                    <div>
                      <p className="t-label c-muted">{r.label}</p>
                      <p className={`t-body ${r.found ? "" : "c-muted"}`}>{r.value}</p>
                    </div>
                  </li>
                ))}
              </ul>
              <hr className={s.divider} />
              <p className="t-label c-accent">Suggested searches</p>
              <div className={s.suggestions}>
                {breakdown.suggestions.map((sg) => (
                  <button
                    key={sg.label}
                    type="button"
                    className={s.suggestion}
                    onClick={() => navigate(searchHref(sg.filters, sg.q))}
                  >
                    <span className={`t-body-md ${s.sgLabel}`}>{sg.label}</span>
                    <span className="t-small c-muted">{plural(sg.count, "project")}</span>
                    <img src={arrowIcon} width={18} height={18} alt="" />
                  </button>
                ))}
              </div>
              <Button className={s.searchBtn} onClick={() => navigate(searchHref(breakdown.filters, breakdown.q))}>
                Search with these filters
              </Button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
