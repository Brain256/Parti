import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Link } from "react-router-dom";
import s from "./Button.module.css";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "accent";

interface Common {
  variant?: ButtonVariant;
  block?: boolean;
  className?: string;
  children: ReactNode;
}

type AsButton = Common & ButtonHTMLAttributes<HTMLButtonElement> & { to?: undefined };
type AsLink = Common & { to: string; onClick?: () => void };

export function Button(props: AsButton | AsLink) {
  const { variant = "primary", block, className, children } = props;
  const cls = [s.btn, s[variant], block ? s.block : "", className ?? ""].join(" ");
  if (props.to !== undefined) {
    return (
      <Link to={props.to} className={cls} onClick={props.onClick}>
        {children}
      </Link>
    );
  }
  const { variant: _v, block: _b, className: _c, children: _ch, type = "button", ...rest } = props as AsButton;
  return (
    <button type={type} className={cls} {...rest}>
      {children}
    </button>
  );
}
