import type { CSSProperties } from "react";
import type { Project } from "../data/types";

interface PhotoProps {
  project: Project;
  height: number | string;
  radius?: number;
  className?: string;
  eager?: boolean;
  width?: number | string;
  /** Override the project's default crop */
  position?: string;
}

/** Project photo cropped to fill its box, using the crop from the Figma thumbnails. */
export function Photo({ project, height, radius = 0, className, eager, width = "100%", position }: PhotoProps) {
  const style: CSSProperties = {
    width,
    height,
    objectFit: "cover",
    objectPosition: position ?? project.photoPosition ?? "center",
    borderRadius: radius,
    flexShrink: 0,
    background: "var(--color-line)",
  };
  return (
    <img
      src={project.photo}
      alt={`${project.name} by ${project.architect}`}
      style={style}
      className={className}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
    />
  );
}
