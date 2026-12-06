import { useEffect, useState } from "react";
import checkIcon from "../../assets/icons/check-green.svg";
import { Badge } from "../../components/Badge";
import { Button } from "../../components/Button";
import { CloseButton, Modal } from "../../components/Modal";
import type { Collection } from "../../data/types";
import { useApp } from "../../state/AppState";
import { plural, wait } from "../../lib/util";
import { MiroBoardPreview } from "./ExportPreview";
import m from "./modals.module.css";

type Phase = "confirm" | "exporting" | "error" | "success";

interface MiroModalProps {
  open: boolean;
  onClose: () => void;
  collection: Collection;
  count: number;
}

/**
 * Simulated Miro export. To demo both outcomes from the prototype, the first
 * export fails with an expired sign-in and the retry succeeds. "Reset demo data"
 * in the footer brings the failure back.
 */
export function MiroModal({ open, onClose, collection, count }: MiroModalProps) {
  const { recordMiroExport, showToast } = useApp();
  const [phase, setPhase] = useState<Phase>("confirm");
  const [retrying, setRetrying] = useState(false);

  useEffect(() => {
    if (open) {
      setPhase("confirm");
      setRetrying(false);
    }
  }, [open]);

  const exportNow = async (retry: boolean) => {
    setRetrying(retry);
    setPhase("exporting");
    await wait(retry ? 1600 : 1300);
    const attempt = recordMiroExport();
    setPhase(attempt === 1 ? "error" : "success");
  };

  const n = plural(count, "precedent");
  const busy = phase === "exporting";

  let title = "Export to Miro";
  let body = `Send all ${n} in ${collection.shortName} to your Miro board, with images, drawings and citations attached.`;
  let list = [
    "Full-resolution images and labelled drawings",
    "Your notes and tags, grouped into frames by tag",
    "APA 7 citation and source link on every precedent",
  ];
  let panelTitle = "Board: Studio pin-up board  ▾";
  let panelSub = "Connected as michelle.doe@uwaterloo.ca";
  let badge = <Badge tone="success">Connected</Badge>;

  if (phase === "error") {
    title = "Couldn't export to Miro";
    body = "Your Miro sign-in expired, so nothing was sent. Your collection is safe and nothing was lost.";
    list = [
      `All ${n} are still saved in ${collection.shortName}`,
      "Reconnecting takes about 10 seconds",
      "Or download the whole collection as a PDF instead",
    ];
    panelTitle = "Miro session expired (MIRO_AUTH_401)";
    panelSub = "Still stuck? Email support@parti.app";
    badge = <Badge tone="error">Error</Badge>;
  }

  if (phase === "success") {
    title = "Exported to Miro";
    body = `All ${n} are now on your Studio pin-up board, each with its drawings and citation.`;
    list = [`${plural(count, "frame")} created, grouped by tag`, "Images and drawings at full resolution", "Citation and source link on every frame"];
    panelTitle = "Board: Studio pin-up board";
    panelSub = `Shared with your ${collection.shortName} studio group`;
    badge = <Badge tone="success">Done</Badge>;
  }

  return (
    <Modal open={open} onClose={busy ? () => undefined : onClose} labelledBy="miro-title">
      <div className={m.header} style={{ minHeight: 48, justifyContent: "flex-end" }}>
        {!busy && <CloseButton onClick={onClose} />}
      </div>
      <h2 id="miro-title" className="t-h2">
        {title}
      </h2>
      <p className="t-body c-muted">{body}</p>
      <ul className={m.list}>
        {list.map((b) => (
          <li key={b} className={m.listItem}>
            <img src={checkIcon} width={18} height={18} alt="" />
            <span className="t-body">{b}</span>
          </li>
        ))}
      </ul>
      {phase !== "error" && <MiroBoardPreview collection={collection} />}
      <div className={m.panel}>
        <div className={m.panelText}>
          <p className="t-body-md" style={{ whiteSpace: "pre-wrap" }}>
            {panelTitle}
          </p>
          <p className="t-small c-muted">{panelSub}</p>
        </div>
        {badge}
      </div>
      <div className={m.actions}>
        {(phase === "confirm" || (busy && !retrying)) && (
          <>
            <Button variant="secondary" onClick={onClose} disabled={busy}>
              Cancel
            </Button>
            <Button block onClick={() => exportNow(false)} disabled={busy}>
              {busy ? (
                <>
                  <span className={m.spinner} aria-hidden /> Exporting…
                </>
              ) : (
                `Export ${n}`
              )}
            </Button>
          </>
        )}
        {(phase === "error" || (busy && retrying)) && (
          <>
            <Button
              variant="secondary"
              disabled={busy}
              onClick={() => showToast("PDF export isn't available in this prototype yet.")}
            >
              Download PDF
            </Button>
            <Button block onClick={() => exportNow(true)} disabled={busy}>
              {busy ? (
                <>
                  <span className={m.spinner} aria-hidden /> Reconnecting…
                </>
              ) : (
                "Reconnect Miro & retry"
              )}
            </Button>
          </>
        )}
        {phase === "success" && (
          <>
            <Button variant="secondary" onClick={onClose}>
              Back to collection
            </Button>
            <Button block onClick={() => window.open("https://miro.com/app/dashboard/", "_blank", "noopener")}>
              Open in Miro
            </Button>
          </>
        )}
      </div>
    </Modal>
  );
}
