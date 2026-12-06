import lockIcon from "../../assets/icons/lock.svg";
import checkIcon from "../../assets/icons/check-green.svg";
import { Badge } from "../../components/Badge";
import { Button } from "../../components/Button";
import { CadFileList } from "../../components/CadFileList";
import { CloseButton, Modal } from "../../components/Modal";
import type { Project } from "../../data/types";
import { useApp } from "../../state/AppState";
import m from "./modals.module.css";

const benefits = [
  "CAD files for 900+ precedents, clean and layered",
  "Unlimited collections and exports to Miro",
  "Plans and sections stay free, always",
];

export function PaywallModal({ open, onClose, project }: { open: boolean; onClose: () => void; project: Project }) {
  const { startTrial, showToast } = useApp();

  const start = () => {
    startTrial();
    onClose();
    showToast(`Your 14-day Pro trial has started. CAD files for ${project.name} are unlocked.`);
  };

  return (
    <Modal open={open} onClose={onClose} labelledBy="paywall-title">
      <div className={m.header}>
        <div className={m.iconTile}>
          <img src={lockIcon} width={24} height={24} alt="" />
        </div>
        <CloseButton onClick={onClose} />
      </div>
      <h2 id="paywall-title" className="t-h2">
        CAD files are part of Parti Pro
      </h2>
      <p className="t-body c-muted">
        Get the editable DWG and Rhino files for {project.name} so you can model from real details instead of tracing
        screenshots.
      </p>
      {project.cadFiles && (
        <div className={m.panel} style={{ display: "block" }}>
          <p className="t-body-md" style={{ marginBottom: 10 }}>
            What's in the {project.name} download
          </p>
          <CadFileList files={project.cadFiles} />
        </div>
      )}
      <ul className={m.list}>
        {benefits.map((b) => (
          <li key={b} className={m.listItem}>
            <img src={checkIcon} width={18} height={18} alt="" />
            <span className="t-body">{b}</span>
          </li>
        ))}
      </ul>
      <div className={m.panel}>
        <div className={m.panelText}>
          <p className="t-body-md">Free for 14 days with your @uwaterloo.ca email</p>
          <p className="t-small c-muted">Then $5/month student price. Cancel anytime.</p>
        </div>
        <Badge tone="success">Student</Badge>
      </div>
      <div className={m.actions}>
        <Button variant="secondary" onClick={onClose}>
          Not now
        </Button>
        <Button variant="accent" block onClick={start}>
          Start free 14-day trial
        </Button>
      </div>
    </Modal>
  );
}
