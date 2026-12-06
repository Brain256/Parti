import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { GTAOPass } from "three/examples/jsm/postprocessing/GTAOPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { Kit, labelFor, type MatKey } from "../three/kit";
import { models } from "../three/models";
import { skyGradient } from "../three/textures";
import s from "./MassingViewer.module.css";

interface MassingViewerProps {
  slug: string;
  label: string;
  height?: number;
}

interface Api {
  reset: () => void;
  setCut: (level: number | null) => void;
  setSun: (t: number) => void;
}

const SUN_DEFAULT = 0.72;
const timeLabel = (t: number) => {
  const mins = Math.round((8 + t * 10) * 60);
  const h = Math.floor(mins / 60);
  const m = Math.round((mins % 60) / 15) * 15;
  const hh = ((h + 11) % 12) + 1;
  return `${hh}:${String(m % 60).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
};

/** Average colour of a material, for the legend swatch. */
function swatchOf(mat: THREE.Material) {
  const m = mat as THREE.MeshStandardMaterial;
  const img = m.map?.image as HTMLCanvasElement | undefined;
  if (img && "getContext" in img) {
    const c = document.createElement("canvas");
    c.width = c.height = 1;
    const ctx = c.getContext("2d")!;
    ctx.drawImage(img, 0, 0, 1, 1);
    const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
    return `rgb(${r}, ${g}, ${b})`;
  }
  return `#${m.color.getHexString()}`;
}

/**
 * Interactive 3D model of a project. This file loads only when someone opens the 3D tab.
 * It draws only while the view is moving, so it costs nothing while idle.
 */
export default function MassingViewer({ slug, label, height }: MassingViewerProps) {
  const host = useRef<HTMLDivElement>(null);
  const api = useRef<Api | null>(null);
  const [legend, setLegend] = useState<{ key: MatKey; label: string; color: string }[]>([]);
  const [ready, setReady] = useState(false);
  const [cut, setCut] = useState<number | null>(null);
  const [sun, setSun] = useState(SUN_DEFAULT);
  const def = models[slug];

  useEffect(() => {
    const el = host.current;
    if (!el || !def) return;
    const sun0 = def.sun ?? SUN_DEFAULT;
    setReady(false);
    setCut(null);
    setSun(sun0);

    const small = window.matchMedia("(max-width: 700px)").matches;
    const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.5 : 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.localClippingEnabled = true;
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, 0.5, 2000);

    // Soft image-based light for reflections in glass and metal
    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    const envMap = pmrem.fromScene(room, 0.04).texture;
    room.dispose();
    scene.environment = envMap;
    scene.environmentIntensity = 0.55;

    // Build the model
    const materials = new Map<MatKey, THREE.Material>();
    const kit = new Kit();
    def.build(kit);
    const { group, used } = kit.build(materials);
    scene.add(group);

    const bounds = kit.bounds.clone();
    const centre = bounds.getCenter(new THREE.Vector3());
    const size = bounds.getSize(new THREE.Vector3());
    const span = Math.max(size.x, size.y, size.z);
    const target = new THREE.Vector3(centre.x, size.y * 0.38, centre.z);

    // Ground, fading into the horizon
    const groundMat = new THREE.MeshStandardMaterial({ roughness: 1 });
    const ground = new THREE.Mesh(new THREE.CircleGeometry(span * 12, 72), groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(centre.x, -0.02, centre.z);
    ground.receiveShadow = true;
    scene.add(ground);

    // Lights
    const hemi = new THREE.HemisphereLight(0xdde7f3, 0xb9b2a4, 0.7);
    scene.add(hemi);
    const sunLight = new THREE.DirectionalLight(0xfff1dc, 3);
    sunLight.castShadow = true;
    const shadowSize = small ? 2048 : 4096;
    sunLight.shadow.mapSize.set(shadowSize, shadowSize);
    const reach = span * 1.25;
    Object.assign(sunLight.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 1, far: span * 6 });
    sunLight.shadow.bias = -0.0003;
    sunLight.shadow.normalBias = 0.04;
    sunLight.shadow.radius = 3;
    sunLight.target.position.copy(centre);
    scene.add(sunLight, sunLight.target);

    // Post-processing: multisampled render, ambient occlusion, then tone mapping
    const rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
    const composer = new EffectComposer(renderer, rt);
    composer.addPass(new RenderPass(scene, camera));
    let gtao: GTAOPass | null = null;
    if (!small) {
      gtao = new GTAOPass(scene, camera, 1, 1);
      gtao.updateGtaoMaterial({ radius: Math.max(1.2, span * 0.035), distanceExponent: 1.4, thickness: 1.5, scale: 1.1, samples: 16 });
      gtao.blendIntensity = 0.85;
      // Clear glass should not darken what is behind it
      const glassy = group.children.filter((m) => m.userData.key === "glassClear");
      const g = gtao as unknown as { _overrideVisibility: () => void; _restoreVisibility: () => void };
      const hide = g._overrideVisibility.bind(gtao);
      const show = g._restoreVisibility.bind(gtao);
      g._overrideVisibility = () => {
        hide();
        glassy.forEach((m) => (m.visible = false));
      };
      g._restoreVisibility = () => {
        show();
        glassy.forEach((m) => (m.visible = true));
      };
      composer.addPass(gtao);
    }
    composer.addPass(new OutputPass());

    // Controls, with a render loop that runs only while the view is changing
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.maxPolarAngle = Math.PI / 2.08;
    controls.minDistance = span * 0.35;
    controls.maxDistance = span * 4.5;
    controls.screenSpacePanning = false;

    let raf = 0;
    const frame = () => {
      raf = 0;
      const moving = controls.update();
      composer.render();
      if (moving) request();
    };
    const request = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    controls.addEventListener("change", request);

    const dir = new THREE.Vector3(...(def.view ?? [1.1, 0.6, 1.25])).normalize();
    const radius = size.length() / 2;
    const reset = () => {
      const vFov = THREE.MathUtils.degToRad(camera.fov);
      const hFov = 2 * Math.atan(Math.tan(vFov / 2) * camera.aspect);
      const dist = (radius / Math.sin(Math.min(vFov, hFov) / 2)) * 0.8;
      controls.target.copy(target);
      camera.position.copy(target).addScaledVector(dir, dist);
      controls.update();
      request();
    };

    // Sun position: t = 0 is 8 am (east), t = 1 is 6 pm (west), passing south at midday
    const setSunPos = (t: number) => {
      const az = Math.PI * (0.08 + t * 0.84);
      const elev = 0.22 + 0.72 * Math.sin(Math.PI * (0.1 + t * 0.8));
      const d = span * 3;
      sunLight.position.set(centre.x + Math.cos(az) * Math.cos(elev) * d, Math.sin(elev) * d, centre.z + Math.sin(az) * Math.cos(elev) * d);
      const warm = 1 - Math.min(1, (elev - 0.2) / 0.6);
      sunLight.color.setHSL(0.1, 0.25 + warm * 0.55, 0.92 - warm * 0.12);
      sunLight.intensity = (dark ? 2.2 : 4.5) * (0.65 + 0.35 * Math.min(1, elev / 0.6));
      request();
    };

    // Section cut: keep everything below a horizontal plane, site and trees excepted
    const plane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);
    const cutTo = (level: number | null) => {
      const on = level !== null;
      if (on) {
        const levels = def.levels ?? Array.from({ length: def.floors }, (_, i) => i * def.fh);
        plane.constant = (levels[level] ?? level * def.fh) + 1.3;
      }
      group.children.forEach((o) => {
        if (o.userData.site) return;
        const m = (o as THREE.Mesh).material as THREE.Material;
        const had = !!m.clippingPlanes?.length;
        m.clippingPlanes = on ? [plane] : null;
        m.clipShadows = true;
        if (m.userData.side === undefined) m.userData.side = m.side;
        m.side = on ? THREE.DoubleSide : m.userData.side;
        if (had !== on) m.needsUpdate = true;
      });
      request();
    };

    // Colours follow the light/dark theme
    let dark = false;
    let sky: THREE.Texture | null = null;
    const applyTheme = () => {
      dark = document.documentElement.dataset.theme === "dark";
      const top = dark ? "#0e1626" : "#9fbbdc";
      const horizon = dark ? "#2c3a52" : "#eef0ee";
      sky?.dispose();
      sky = skyGradient(top, horizon);
      scene.background = sky;
      scene.fog = new THREE.Fog(horizon, span * 3.2, span * 10);
      groundMat.color.set(dark ? "#3a4048" : "#cfcdc4");
      hemi.intensity = dark ? 0.3 : 0.3;
      hemi.color.set(dark ? "#8da2c4" : "#dde7f3");
      scene.environmentIntensity = dark ? 0.22 : 0.32;
      renderer.toneMappingExposure = dark ? 0.9 : 1;
      const lit = materials.get("glassLit") as THREE.MeshStandardMaterial | undefined;
      if (lit) lit.emissiveIntensity = dark ? 1.6 : 0;
      (materials.get("context") as THREE.MeshStandardMaterial | undefined)?.color.set(dark ? "#5b626d" : "#e4e2dd");
      setSunPos(sunT);
    };
    let sunT = sun0;
    const themeWatch = new MutationObserver(applyTheme);
    themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    const resize = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h);
      composer.setSize(w, h);
      composer.setPixelRatio(renderer.getPixelRatio());
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      request();
    };
    const sizeWatch = new ResizeObserver(resize);
    sizeWatch.observe(el);

    api.current = {
      reset,
      setCut: cutTo,
      setSun: (t) => {
        sunT = t;
        setSunPos(t);
      },
    };
    applyTheme();
    resize();
    reset();
    setLegend(used.map((key) => ({ key, label: labelFor(key), color: swatchOf(materials.get(key)!) })));
    setReady(true);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      api.current = null;
      themeWatch.disconnect();
      sizeWatch.disconnect();
      controls.dispose();
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh) o.geometry.dispose();
      });
      materials.forEach((m) => {
        const sm = m as THREE.MeshStandardMaterial;
        sm.map?.dispose();
        sm.bumpMap?.dispose();
        m.dispose();
      });
      groundMat.dispose();
      sky?.dispose();
      envMap.dispose();
      pmrem.dispose();
      gtao?.dispose();
      composer.dispose();
      rt.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [def]);

  if (!def) return null;
  const floors = def.floors;

  return (
    <div className={s.wrap}>
      <div className={s.stage}>
        <div ref={host} className={s.canvas} style={height ? { height } : undefined} role="img" aria-label={`3D model of ${label}`} />
        {!ready && <div className={`t-small ${s.loading}`}>Building model…</div>}
        <div className={s.overlay}>
          <span className={`t-small ${s.hint}`}>Drag to rotate · right-drag to pan · scroll to zoom</span>
          <button type="button" className={`t-small ${s.reset}`} onClick={() => api.current?.reset()}>
            Reset view
          </button>
        </div>
      </div>
      <div className={s.tools}>
        <label className={s.tool}>
          <span className="t-small">
            <strong>Cut floors</strong> <span className="c-muted">{cut === null ? "Whole building" : `Plan of floor ${cut + 1}`}</span>
          </span>
          <input
            type="range"
            min={0}
            max={floors}
            step={1}
            value={cut === null ? floors : cut}
            onChange={(e) => {
              const v = Number(e.target.value);
              const next = v >= floors ? null : v;
              setCut(next);
              api.current?.setCut(next);
            }}
            aria-label="Cut the model at a floor"
          />
        </label>
        <label className={s.tool}>
          <span className="t-small">
            <strong>Sun</strong> <span className="c-muted">{timeLabel(sun)}</span>
          </span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={sun}
            onChange={(e) => {
              const v = Number(e.target.value);
              setSun(v);
              api.current?.setSun(v);
            }}
            aria-label="Time of day"
          />
        </label>
      </div>
      <ul className={s.legend} aria-label="Materials">
        {legend.map((l) => (
          <li key={l.key} className={s.key}>
            <span className={s.swatch} style={{ background: l.color }} aria-hidden />
            <span className="t-small">{l.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
