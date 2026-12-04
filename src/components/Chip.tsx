import type { ButtonHTMLAttributes, ReactNode } from "react";
import s from "./Chip.module.css";

interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean;
  children: ReactNode;
}

export function Chip({ selected, children, className, type = "button", ...rest }: ChipProps) {
  return (
    <button
      type={type}
      className={[s.chip, selected ? s.selected : "", className ?? ""].join(" ")}
      aria-pressed={selected}
      {...rest}
    >
      {children}
    </button>
  );
}

/** Selected chip with a remove "×", used for active filters and tags. */
export function RemovableChip({ children, onRemove, label }: { children: ReactNode; onRemove: () => void; label: string }) {
  return (
    <button type="button" className={`${s.chip} ${s.selected}`} onClick={onRemove} aria-label={`Remove ${label}`}>
      {children}
      <span className={s.x} aria-hidden>
        ×
      </span>
    </button>
  );
}
