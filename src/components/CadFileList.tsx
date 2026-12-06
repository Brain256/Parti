import type { CadFile } from "../data/types";
import s from "./CadFileList.module.css";

/** The CAD files in a project's Pro download, grouped into 2D drawings and 3D models. */
export function CadFileList({ files }: { files: CadFile[] }) {
  const groups: { kind: CadFile["kind"]; title: string }[] = [
    { kind: "2d", title: "2D drawings" },
    { kind: "3d", title: "3D models" },
  ];
  return (
    <div className={s.groups}>
      {groups.map((g) => {
        const list = files.filter((f) => f.kind === g.kind);
        if (!list.length) return null;
        return (
          <div key={g.kind} className={s.group}>
            <p className="t-label c-muted">{g.title}</p>
            <ul className={s.list}>
              {list.map((f) => (
                <li key={f.name} className={s.item}>
                  <span className="t-small">{f.name}</span>
                  <span className={`t-label ${s.format}`}>{f.format}</span>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}
