import bg from "../assets/drawings/bg.svg";
import planWalls from "../assets/drawings/plan-walls.svg";
import planCore from "../assets/drawings/plan-core.svg";
import sectionFrame from "../assets/drawings/section-frame.svg";
import sectionAirflow from "../assets/drawings/section-airflow.svg";
import s from "./Drawing.module.css";

interface DrawingProps {
  kind: "plan" | "section";
  height: number;
  radius?: number;
  className?: string;
  /** Show a 1:200 scale bar (and a north arrow on plans) */
  scale?: boolean;
}

/**
 * Labelled plan / section drawing from the Figma "Drawing" component.
 * Layers are positioned with the same percentage insets as the design so it scales to any box.
 */
export function Drawing({ kind, height, radius = 0, className, scale }: DrawingProps) {
  return (
    <div
      className={[s.drawing, className ?? ""].join(" ")}
      style={{ height, borderRadius: radius }}
      role="img"
      aria-label={kind === "plan" ? "Typical floor plan with four units around a central core" : "Section A–A showing four levels and a central light well"}
    >
      <img src={bg} alt="" className={s.fill} />
      {kind === "plan" ? (
        <>
          <div className={s.layer} style={{ inset: "10.71% 7.5%" }}>
            <div className={s.layer} style={{ inset: "-0.91% -0.59%" }}><img src={planWalls} alt="" className={s.fill} /></div>
          </div>
          <div className={s.layer} style={{ inset: "17.86% 37.5%" }}>
            <div className={s.layer} style={{ inset: "-0.42% 0" }}><img src={planCore} alt="" className={s.fill} /></div>
          </div>
          <span className={`${s.label} ${s.blue}`} style={{ top: "28.21%", left: "15%" }}>UNIT A</span>
          <span className={`${s.label} ${s.blue}`} style={{ top: "67.5%", left: "15%" }}>UNIT B</span>
          <span className={`${s.label} ${s.blue}`} style={{ top: "46.07%", left: "44.5%" }}>CORE</span>
          <span className={`${s.label} ${s.blue}`} style={{ top: "28.21%", left: "75%" }}>UNIT C</span>
          <span className={`${s.label} ${s.blue}`} style={{ top: "67.5%", left: "75%" }}>UNIT D</span>
        </>
      ) : (
        <>
          <div className={s.layer} style={{ inset: "10.71% 2.5% 14.29% 2.5%" }}>
            <div className={s.layer} style={{ inset: "-0.73% 0 -0.71% 0" }}><img src={sectionFrame} alt="" className={s.fill} /></div>
          </div>
          <div className={s.layer} style={{ inset: "14.29% 5% 17.86% 5%" }}>
            <img src={sectionAirflow} alt="" className={s.fill} />
          </div>
          <span className={`${s.label} ${s.pink}`} style={{ top: "3.57%", left: "68%" }}>Passive airflow</span>
          <span className={`${s.label} ${s.pink}`} style={{ top: "76.43%", left: "51.5%" }}>Light well</span>
          <span className={`${s.label} ${s.level}`} style={{ top: "32.14%", left: "12%" }}>L4</span>
          <span className={`${s.label} ${s.level}`} style={{ top: "48.21%", left: "12%" }}>L3</span>
          <span className={`${s.label} ${s.level}`} style={{ top: "64.29%", left: "12%" }}>L2</span>
          <span className={`${s.label} ${s.level}`} style={{ top: "80.36%", left: "12%" }}>L1</span>
        </>
      )}
      {scale && (
        <div className={s.scale} aria-label="Scale 1:200">
          <svg width="64" height="10" viewBox="0 0 64 10" aria-hidden>
            <rect x="0.5" y="2.5" width="16" height="5" fill="#16181d" />
            <rect x="16.5" y="2.5" width="16" height="5" fill="#ffffff" stroke="#16181d" />
            <rect x="32.5" y="2.5" width="31" height="5" fill="#16181d" />
          </svg>
          <span>0 · 5 · 10 m · 1:200</span>
        </div>
      )}
      {scale && kind === "plan" && (
        <svg className={s.north} width="22" height="30" viewBox="0 0 22 30" aria-label="North arrow">
          <path d="M11 2 L18 22 L11 18 L4 22 Z" fill="#16181d" />
          <text x="11" y="29.5" fontSize="8" textAnchor="middle" fill="#16181d" fontFamily="sans-serif">N</text>
        </svg>
      )}
    </div>
  );
}
