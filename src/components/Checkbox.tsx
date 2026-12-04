import type { ReactNode } from "react";
import checkIcon from "../assets/icons/checkbox-check.svg";
import s from "./Checkbox.module.css";

interface CheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  children: ReactNode;
  tone?: "ink" | "primary" | "muted";
  className?: string;
}

export function Checkbox({ checked, onChange, children, tone = "ink", className }: CheckboxProps) {
  return (
    <label className={[s.row, className ?? ""].join(" ")}>
      <input type="checkbox" className="visually-hidden" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className={checked ? `${s.box} ${s.on}` : s.box} aria-hidden>
        {checked && <img src={checkIcon} width={13} height={13} alt="" />}
      </span>
      <span className={`t-small ${s[tone]}`}>{children}</span>
    </label>
  );
}
