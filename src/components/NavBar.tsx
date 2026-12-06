import { Link, NavLink } from "react-router-dom";
import mark from "../assets/icons/mark.svg";
import { Badge } from "./Badge";
import { ThemeToggle } from "./ThemeToggle";
import { useApp } from "../state/AppState";
import s from "./NavBar.module.css";

const links = [
  { to: "/search", label: "Search" },
  { to: "/brief", label: "Brief breakdown" },
  { to: "/compare", label: "Compare" },
  { to: "/collections", label: "Collections" },
];

export function NavBar() {
  const { plan, compare } = useApp();
  return (
    <header className={s.bar}>
      <div className={s.inner}>
        <Link to="/" className={s.logo} aria-label="Parti home">
          <img src={mark} width={28} height={28} alt="" className="icon-ink" />
          <span className="t-h2">Parti</span>
        </Link>
        <nav className={s.links} aria-label="Main">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} className={({ isActive }) => (isActive ? `${s.link} ${s.active}` : s.link)}>
              {l.label}
              {l.to === "/compare" && compare.length > 0 && <span className={s.count}>{compare.length}</span>}
            </NavLink>
          ))}
        </nav>
        <div className={s.right}>
          <ThemeToggle />
          {plan === "pro-trial" ? <Badge tone="accent">Pro · Trial</Badge> : <Badge tone="success">Student · Free</Badge>}
          <div className={s.avatar} title="Michelle Doe">
            MD
          </div>
        </div>
      </div>
    </header>
  );
}
