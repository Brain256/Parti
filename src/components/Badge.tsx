import type { ReactNode } from "react";
import s from "./Badge.module.css";

export type BadgeTone = "neutral" | "primary" | "accent" | "success" | "error";

export function Badge({ tone = "neutral", children }: { tone?: BadgeTone; children: ReactNode }) {
  return <span className={`${s.badge} ${s[tone]} t-label`}>{children}</span>;
}
