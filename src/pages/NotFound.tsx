import { Button } from "../components/Button";

export function NotFound() {
  return (
    <div className="page" style={{ alignItems: "flex-start", paddingTop: 72 }}>
      <p className="t-label c-accent">404</p>
      <h1 className="t-h1">We couldn't find that page.</h1>
      <p className="t-body c-muted">The link may be out of date, or the precedent was removed from the library.</p>
      <Button to="/search">Search precedents</Button>
    </div>
  );
}
