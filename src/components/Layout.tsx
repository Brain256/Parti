import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { NavBar } from "./NavBar";
import { useApp } from "../state/AppState";
import s from "./Layout.module.css";

export function Layout() {
  const { toast, resetDemo } = useApp();
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className={s.app}>
      <NavBar />
      <main className={s.main}>
        <Outlet />
      </main>
      <footer className={s.footer}>
        <span className="t-small c-muted">Parti prototype · sample data only · drawings and photos are credited to their architects</span>
        <button type="button" className={`t-small ${s.reset}`} onClick={resetDemo}>
          Reset demo data
        </button>
      </footer>
      <div className={s.toastRegion} aria-live="polite">
        {toast && (
          <div key={toast.id} className={s.toast}>
            {toast.message}
          </div>
        )}
      </div>
    </div>
  );
}
