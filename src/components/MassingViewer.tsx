import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { flatRoles, roleInfo, type Massing, type MassingRole } from "../data/massing";
import s from "./MassingViewer.module.css";

interface MassingViewerProps {
  model: Massing;
  label: string;
  height?: number;
}

const FLOOR_GAP = 0.3;
const cssVar = (name: string, fallback: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;

/**
 * Interactive 3D massing model. This file is loaded only when someone opens a 3D tab,
 * and it redraws only when the model is moved, so it costs nothing while idle.
 */
export default function MassingViewer({ model, label, height = 440 }: MassingViewerProps) {
  const host = useRef<HTMLDivElement>(null);
  const resetRef = useRef<() => void>(() => undefined);

  useEffect(() => {
    const el = host.current;
    if (!el) return;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.5, 1000);

    scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8f99, 1.6));
    const sun = new THREE.DirectionalLight(0xffffff, 2.2);
    sun.position.set(40, 70, 50);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -60, right: 60, top: 60, bottom: -60, near: 1, far: 220 });
    scene.add(sun);

    // Ground and a 10 m grid for scale
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), new THREE.MeshStandardMaterial({ roughness: 1 }));
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);
    const grid = new THREE.GridHelper(160, 16);
    grid.position.y = 0.02;
    scene.add(grid);

    // Building parts: one slice per floor so the storeys read clearly
    const building = new THREE.Group();
    const materials = new Map<MassingRole, THREE.Material>();
    const edgeMat = new THREE.LineBasicMaterial({ color: 0x1d222c, transparent: true, opacity: 0.35 });
    const matFor = (role: MassingRole) => {
      if (!materials.has(role)) {
        const info = roleInfo[role];
        materials.set(
          role,
          new THREE.MeshStandardMaterial({
            color: info.color,
            roughness: 0.85,
            transparent: info.opacity !== undefined,
            opacity: info.opacity ?? 1,
          }),
        );
      }
      return materials.get(role)!;
    };
    const addBox = (role: MassingRole, w: number, h: number, d: number, x: number, y: number, z: number) => {
      const geo = new THREE.BoxGeometry(w, h, d);
      const mesh = new THREE.Mesh(geo, matFor(role));
      mesh.position.set(x, y, z);
      mesh.castShadow = role !== "glass";
      mesh.receiveShadow = true;
      building.add(mesh);
      const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo), edgeMat);
      edges.position.copy(mesh.position);
      building.add(edges);
    };

    const fh = model.floorHeight;
    for (const part of model.parts) {
      const cx = part.x + part.w / 2;
      const cz = part.z + part.d / 2;
      const flat = flatRoles[part.role];
      if (flat === "ground") {
        addBox(part.role, part.w, 0.12, part.d, cx, part.from * fh + 0.06, cz);
        continue;
      }
      for (let f = part.from; f < part.to; f++) {
        if (flat === "slab") addBox(part.role, part.w, 0.3, part.d, cx, f * fh + 0.15, cz);
        else addBox(part.role, part.w, fh - FLOOR_GAP, part.d, cx, f * fh + (fh - FLOOR_GAP) / 2, cz);
      }
    }
    scene.add(building);

    // Frame the camera on the building
    const box = new THREE.Box3().setFromObject(building);
    const centre = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    const span = Math.max(size.x, size.y, size.z);
    const home = new THREE.Vector3(centre.x + span * 1.55, centre.y + span * 1.15, centre.z + span * 1.95);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(centre);
    controls.maxPolarAngle = Math.PI / 2.05;
    controls.minDistance = span * 0.6;
    controls.maxDistance = span * 5;

    const render = () => renderer.render(scene, camera);
    controls.addEventListener("change", render);

    const reset = () => {
      camera.position.copy(home);
      controls.target.copy(centre);
      controls.update();
      render();
    };
    resetRef.current = reset;

    // Colours follow the light/dark theme
    const applyTheme = () => {
      const dark = document.documentElement.dataset.theme === "dark";
      scene.background = new THREE.Color(cssVar("--color-sunken", "#f3f5f9"));
      (ground.material as THREE.MeshStandardMaterial).color.set(dark ? "#2a3442" : "#e8ebf0");
      const gridMats = Array.isArray(grid.material) ? grid.material : [grid.material];
      for (const m of gridMats) {
        (m as THREE.LineBasicMaterial).color.set(dark ? "#3c4859" : "#cfd5de");
        m.transparent = true;
        m.opacity = 0.8;
      }
      render();
    };
    const themeWatch = new MutationObserver(applyTheme);
    themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    const resize = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      render();
    };
    const sizeWatch = new ResizeObserver(resize);
    sizeWatch.observe(el);

    applyTheme();
    resize();
    reset();

    return () => {
      themeWatch.disconnect();
      sizeWatch.disconnect();
      controls.dispose();
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh || o instanceof THREE.LineSegments) o.geometry.dispose();
      });
      materials.forEach((m) => m.dispose());
      edgeMat.dispose();
      (ground.material as THREE.Material).dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [model]);

  const roles = [...new Set(model.parts.map((p) => p.role))];

  return (
    <div className={s.wrap}>
      <div ref={host} className={s.canvas} style={{ height }} role="img" aria-label={`3D massing model of ${label}`} />
      <div className={s.overlay}>
        <span className={`t-small ${s.hint}`}>Drag to rotate · scroll or pinch to zoom · grid squares are 10 m</span>
        <button type="button" className={`t-small ${s.reset}`} onClick={() => resetRef.current()}>
          Reset view
        </button>
      </div>
      <ul className={s.legend} aria-label="Key">
        {roles.map((r) => (
          <li key={r} className={s.key}>
            <span className={s.swatch} style={{ background: roleInfo[r].color }} aria-hidden />
            <span className="t-small">{roleInfo[r].label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
