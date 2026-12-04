import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import closeIcon from "../assets/icons/close.svg";
import s from "./Modal.module.css";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  labelledBy: string;
  width?: number;
  children: ReactNode;
}

export function Modal({ open, onClose, labelledBy, width = 560, children }: ModalProps) {
  const panel = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const prevFocus = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeRef.current();
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panel.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      prevFocus?.focus?.();
    };
  }, [open]);

  if (!open) return null;

  return createPortal(
    <div className={s.root}>
      <div className={s.overlay} onClick={onClose} aria-hidden />
      <div
        ref={panel}
        className={s.panel}
        style={{ width }}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        tabIndex={-1}
      >
        {children}
      </div>
    </div>,
    document.body,
  );
}

export function CloseButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" className={s.close} onClick={onClick} aria-label="Close">
      <img src={closeIcon} width={22} height={22} alt="" />
    </button>
  );
}
