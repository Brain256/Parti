import { useEffect, useState, type KeyboardEvent } from "react";
import { useNavigate } from "react-router-dom";
import plusIcon from "../../assets/icons/plus.svg";
import { Button } from "../../components/Button";
import { Chip, RemovableChip } from "../../components/Chip";
import { CloseButton, Modal } from "../../components/Modal";
import { Photo } from "../../components/Photo";
import type { Project } from "../../data/types";
import { useApp } from "../../state/AppState";
import { plural } from "../../lib/util";
import m from "./modals.module.css";

function suggestedTags(p: Project): string[] {
  const tags: string[] = [];
  if (p.type === "mid-rise") tags.push("Mid-rise");
  if (p.climate === "cold") tags.push("Cold climate");
  if (p.structure.includes("mass-timber")) tags.push("Mass timber");
  if (/courtyard/i.test(p.circulation + p.passiveStrategy)) tags.push("Courtyard");
  if (/light well/i.test(p.passiveStrategy)) tags.push("Light wells");
  return tags.slice(0, 3);
}

export function SaveModal({ open, onClose, project }: { open: boolean; onClose: () => void; project: Project }) {
  const { collections, saveToCollection, createCollection } = useApp();
  const navigate = useNavigate();
  const [selected, setSelected] = useState(collections[0]?.id ?? "");
  const [tags, setTags] = useState<string[]>(() => suggestedTags(project));
  const [note, setNote] = useState("");
  const [addingTag, setAddingTag] = useState(false);
  const [tagDraft, setTagDraft] = useState("");
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState("");

  // Reset the form each time the modal opens
  useEffect(() => {
    if (!open) return;
    setTags(suggestedTags(project));
    setNote("");
    setAddingTag(false);
    setCreating(false);
    setNewName("");
    setSelected((cur) => cur || collections[0]?.id || "");
  }, [open, project.slug]); // eslint-disable-line react-hooks/exhaustive-deps

  const target = collections.find((c) => c.id === selected);
  const alreadySaved = target?.items.some((i) => i.slug === project.slug);

  const commitTag = () => {
    const t = tagDraft.trim();
    if (t && !tags.includes(t)) setTags([...tags, t]);
    setTagDraft("");
    setAddingTag(false);
  };

  const onTagKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      commitTag();
    }
    if (e.key === "Escape") {
      e.stopPropagation();
      setAddingTag(false);
      setTagDraft("");
    }
  };

  const commitCollection = () => {
    const name = newName.trim();
    if (!name) return;
    const id = createCollection(name);
    setSelected(id);
    setCreating(false);
    setNewName("");
  };

  const save = () => {
    if (!target) return;
    saveToCollection(project.slug, target.id, tags, note);
    onClose();
    navigate(`/collections/${target.id}`);
  };

  return (
    <Modal open={open} onClose={onClose} labelledBy="save-title" width={520}>
      <div className={`${m.header} ${m.headerCenter}`}>
        <h2 id="save-title" className="t-h2">
          Save to collection
        </h2>
        <CloseButton onClick={onClose} />
      </div>

      <div className={m.saving}>
        <Photo project={project} width={72} height={45} radius={8} />
        <div className={m.savingText}>
          <p className="t-body-md">{project.name}</p>
          <p className="t-small c-muted">Images, drawings and citation included</p>
        </div>
      </div>

      <p className="t-label c-muted" id="collection-label">
        Collection
      </p>
      <div className={m.collections} role="radiogroup" aria-labelledby="collection-label">
        {collections.map((c) => {
          const on = c.id === selected;
          return (
            <label key={c.id} className={`${m.option} ${on ? m.optionOn : ""}`}>
              <input
                type="radio"
                name="collection"
                className="visually-hidden"
                checked={on}
                onChange={() => setSelected(c.id)}
              />
              <span className={`${m.radio} ${on ? m.radioOn : ""}`} aria-hidden />
              <span className={`t-body-md ${m.optionName}`}>{c.name}</span>
              <span className="t-small c-muted">{plural(c.items.length, "precedent")}</span>
            </label>
          );
        })}
        {creating ? (
          <div className={m.newRow}>
            <input
              className={m.input}
              autoFocus
              placeholder="Collection name, e.g. ARCH 393 – Library"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") commitCollection();
                if (e.key === "Escape") {
                  e.stopPropagation();
                  setCreating(false);
                }
              }}
            />
            <Button variant="secondary" onClick={commitCollection} disabled={!newName.trim()}>
              Create
            </Button>
          </div>
        ) : (
          <button type="button" className={m.addLink} onClick={() => setCreating(true)}>
            <img src={plusIcon} width={18} height={18} alt="" />
            <span className="link-btn">New collection</span>
          </button>
        )}
      </div>

      <p className="t-label c-muted">Tags (suggested from your filters)</p>
      <div className={m.tags}>
        {tags.map((t) => (
          <RemovableChip key={t} label={t} onRemove={() => setTags(tags.filter((x) => x !== t))}>
            {t}
          </RemovableChip>
        ))}
        {addingTag ? (
          <input
            className={m.tagInput}
            autoFocus
            value={tagDraft}
            placeholder="New tag"
            onChange={(e) => setTagDraft(e.target.value)}
            onKeyDown={onTagKey}
            onBlur={commitTag}
            aria-label="New tag"
          />
        ) : (
          <Chip onClick={() => setAddingTag(true)}>+ Add tag</Chip>
        )}
      </div>

      <label htmlFor="save-note" className="visually-hidden">
        Note
      </label>
      <textarea
        id="save-note"
        className={m.note}
        rows={1}
        placeholder="Add a note: “Look at the light well for my north facade”"
        value={note}
        onChange={(e) => setNote(e.target.value)}
      />

      <div className={m.actions}>
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button block onClick={save} disabled={!target}>
          {alreadySaved ? `Update in ${target?.shortName}` : `Save to ${target?.shortName ?? "collection"}`}
        </Button>
      </div>
    </Modal>
  );
}
