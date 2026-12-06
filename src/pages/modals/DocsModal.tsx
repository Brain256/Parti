import { Button } from "../../components/Button";
import { CloseButton, Modal } from "../../components/Modal";
import type { Collection } from "../../data/types";
import { useApp } from "../../state/AppState";
import { plural } from "../../lib/util";
import { DocsPreview } from "./ExportPreview";
import m from "./modals.module.css";

/** Google Docs export: shows how the document will be organised before sending it. */
export function DocsModal({ open, onClose, collection, count }: { open: boolean; onClose: () => void; collection: Collection; count: number }) {
  const { showToast } = useApp();
  const n = plural(count, "precedent");

  const exportNow = () => {
    onClose();
    showToast(`Created “${collection.name}: precedent study” in Google Docs with ${n} (simulated in this prototype).`);
  };

  return (
    <Modal open={open} onClose={onClose} labelledBy="docs-title" width={600}>
      <div className={m.header} style={{ minHeight: 48, justifyContent: "flex-end" }}>
        <CloseButton onClick={onClose} />
      </div>
      <h2 id="docs-title" className="t-h2">
        Export to Google Docs
      </h2>
      <p className="t-body c-muted">
        One document with a heading per tag. Each precedent gets its photo, architect, your note and its APA 7 citation.
      </p>
      <DocsPreview collection={collection} />
      <div className={m.actions}>
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button block onClick={exportNow}>
          Create Google Doc
        </Button>
      </div>
    </Modal>
  );
}
