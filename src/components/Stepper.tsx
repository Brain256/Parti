import { Link } from "react-router-dom";
import checkWhite from "../assets/icons/check-white.svg";
import s from "./Stepper.module.css";

const steps = [
  { n: 1, label: "Brief", to: "/brief" },
  { n: 2, label: "Search", to: "/search" },
  { n: 3, label: "Compare", to: "/compare" },
  { n: 4, label: "Save & export", to: "/collections" },
];

/** Workflow progress: steps before `current` show as done, `current` is highlighted. */
export function Stepper({ current }: { current: 1 | 2 | 3 | 4 }) {
  return (
    <ol className={s.stepper} aria-label="Research steps">
      {steps.map((step, i) => {
        const state = step.n < current ? "done" : step.n === current ? "current" : "todo";
        return (
          <li key={step.n} className={s.item}>
            {i > 0 && <span className={s.sep} aria-hidden />}
            <Link to={step.to} className={s.step} aria-current={state === "current" ? "step" : undefined}>
              <span className={`${s.dot} ${s[state]}`}>
                {state === "done" ? <img src={checkWhite} width={14} height={14} alt="Done:" /> : step.n}
              </span>
              <span className={state === "current" ? `t-body-md ${s.labelCurrent}` : `t-small ${s[`label_${state}`]}`}>
                {step.label}
              </span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
