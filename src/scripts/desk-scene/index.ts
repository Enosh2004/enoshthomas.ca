/*
 * The live 3D desk scene (v2). Loaded on demand by DeskScene.astro, only on
 * wide screens with motion allowed and WebGL available; everyone else keeps
 * the pre-rendered still. Every clickable object also has a plain link in the
 * page (the [data-target] anchors), which this module keeps positioned over
 * its object so keyboard focus lines up with what it opens.
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import {
  buildChair, buildDesk, buildFloorGlow, buildMonitor, buildMug, buildPi, buildRover,
  type PropColors,
} from './props';
import { SEAT_DROP, seat, type Pose } from './pose';
import { rosScreen, socScreen, terminalScreen, type Screen } from './screens';

const MODEL_URL = '/models/desk/avatar.gltf';
const MAX_YAW = THREE.MathUtils.degToRad(35);
const TARGET = new THREE.Vector3(0, 1.05, 0.45); // what the camera orbits
const CAMERA_OFFSET = new THREE.Vector3(0, 1.0, -2.75); // from TARGET, at yaw 0
const SCREEN_FPS = 12;

export type View = 'scene' | 'avatar';

export interface DeskScene {
  canvas: HTMLCanvasElement;
  /** Freeze the animation at time t (seconds), or pass null to run it live. */
  freeze(t: number | null): void;
  setView(view: View): void;
  /** Hotspot boxes in % of the frame, for the still image's links. */
  targetRects(): Record<string, { left: number; top: number; width: number; height: number }>;
  renderNow(): void;
  setRunning(on: boolean): void;
}

function token(name: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

export async function mountDeskScene(frame: HTMLElement, opts: { pixelRatio?: number } = {}): Promise<DeskScene> {
  const color = (name: string) => new THREE.Color(token(name));
  const colors: PropColors = {
    frame: color('--scene-frame'),
    desk: color('--scene-desk'),
    deskEdge: color('--scene-desk-edge'),
    chair: color('--scene-chair'),
    screen: color('--scene-screen'),
    led: color('--color-brass-light'),
  };
  const fontFamily = token('--font-mono');
  await document.fonts.load(`15px ${fontFamily}`).catch(() => undefined);

  // ---- Renderer ----
  const canvas = document.createElement('canvas');
  canvas.className = 'scene-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power', preserveDrawingBuffer: false });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 20);

  // ---- Room ----
  scene.add(new THREE.AmbientLight(0xffffff, 0.12));
  // A dim, cool fill from behind the camera so his back isn't a black hole.
  const fill = new THREE.DirectionalLight(color('--color-text'), 2.2);
  fill.position.set(-1.2, 2.2, -3);
  scene.add(fill);
  scene.add(buildFloorGlow(token('--color-brass-tint')));
  scene.add(buildDesk(colors));
  const chair = buildChair(colors);
  scene.add(chair);

  const monitors = {
    term: buildMonitor(colors, 0.68, 0.84, 1.2),
    soc: buildMonitor(colors, 0, 1.0, 1.27),
    ros: buildMonitor(colors, -0.68, 0.84, 1.2),
  };
  const brassLight = color('--color-brass-light');
  for (const m of Object.values(monitors)) {
    scene.add(m.group);
    const light = new THREE.PointLight(brassLight, 1.6, 3.2, 1.6);
    light.position.copy(m.lightAt);
    scene.add(light);
  }

  const rover = buildRover(colors);
  rover.position.set(0.62, 0.74, 0.5);
  rover.rotation.y = -0.5;
  rover.scale.setScalar(0.85);
  scene.add(rover);
  const pi = buildPi(colors);
  pi.group.position.set(-0.7, 0.74, 0.56);
  pi.group.rotation.y = 0.3;
  scene.add(pi.group);
  const mug = buildMug(colors);
  mug.position.set(-0.52, 0.74, 0.46);
  scene.add(mug);

  // ---- Screens ----
  const screenColors = {
    bg: token('--scene-screen'),
    text: token('--scene-text'),
    dim: token('--scene-text-dim'),
    alert: token('--color-alert'),
    font: fontFamily,
  };
  const screens: [Screen, THREE.CanvasTexture][] = (
    [
      [terminalScreen(screenColors), monitors.term.screen],
      [socScreen(screenColors), monitors.soc.screen],
      [rosScreen(screenColors), monitors.ros.screen],
    ] as const
  ).map(([s, mesh]) => {
    const tex = new THREE.CanvasTexture(s.canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    (mesh.material as THREE.MeshBasicMaterial).map = tex;
    (mesh.material as THREE.MeshBasicMaterial).color.set(0xffffff);
    return [s, tex];
  });

  // ---- Avatar ----
  const gltf = await new GLTFLoader().loadAsync(MODEL_URL);
  const avatar = gltf.scene;
  avatar.position.set(0, -SEAT_DROP, -0.02);
  scene.add(avatar);
  const pose: Pose = seat(avatar);

  // ---- Targets and their page links ----
  const targets: Record<string, THREE.Object3D> = {
    term: monitors.term.screen,
    soc: monitors.soc.screen,
    ros: monitors.ros.screen,
    rover,
  };
  const anchors = new Map<string, HTMLAnchorElement>();
  frame.querySelectorAll<HTMLAnchorElement>('[data-target]').forEach((a) => anchors.set(a.dataset.target ?? '', a));
  const pickables = Object.entries(targets).map(([id, obj]) => {
    obj.traverse((o) => (o.userData.target = id));
    return obj;
  });
  const boxes = Object.fromEntries(Object.entries(targets).map(([id, obj]) => [id, new THREE.Box3().setFromObject(obj)]));

  // ---- Camera, sizing ----
  let view: View = 'scene';
  let yaw = 0;
  let yawVel = 0;
  let yawGoal = 0;
  let dragging = false;

  function placeCamera() {
    if (view === 'avatar') {
      const head = avatar.getObjectByName('Head');
      const p = new THREE.Vector3();
      head?.getWorldPosition(p);
      camera.fov = 24;
      camera.position.set(p.x, p.y + 0.12, p.z + 1.25);
      camera.lookAt(p.x, p.y + 0.06, p.z);
    } else {
      camera.fov = 30;
      camera.position.copy(CAMERA_OFFSET).applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw).add(TARGET);
      camera.lookAt(TARGET);
    }
    camera.updateProjectionMatrix();
  }

  function resize() {
    const w = frame.clientWidth;
    const h = frame.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(opts.pixelRatio ?? Math.min(window.devicePixelRatio, 1.75));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(() => {
    resize();
    renderNow();
  }).observe(frame);
  resize();

  const corner = new THREE.Vector3();
  function rectOf(id: string) {
    const box = boxes[id];
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (let i = 0; i < 8; i++) {
      corner.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).project(camera);
      minX = Math.min(minX, corner.x); maxX = Math.max(maxX, corner.x);
      minY = Math.min(minY, corner.y); maxY = Math.max(maxY, corner.y);
    }
    return { left: ((minX + 1) / 2) * 100, top: ((1 - maxY) / 2) * 100, width: ((maxX - minX) / 2) * 100, height: ((maxY - minY) / 2) * 100 };
  }
  function placeAnchors() {
    for (const [id, a] of anchors) {
      const r = rectOf(id);
      a.style.left = `${r.left}%`;
      a.style.top = `${r.top}%`;
      a.style.width = `${r.width}%`;
      a.style.height = `${r.height}%`;
    }
  }

  // ---- Pointer: drag to turn, hover for labels, click to open ----
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let hot: string | null = null;
  let downX = 0;
  let downYaw = 0;
  let pointerDown = false;

  function pick(e: PointerEvent): string | null {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    const hit = raycaster.intersectObjects(pickables, true)[0];
    return (hit?.object.userData.target as string | undefined) ?? null;
  }
  function setHot(id: string | null) {
    if (id === hot) return;
    if (hot) anchors.get(hot)?.classList.remove('is-hot');
    hot = id;
    if (hot) anchors.get(hot)?.classList.add('is-hot');
    frame.classList.toggle('is-pointing', Boolean(hot));
  }

  canvas.addEventListener('pointerdown', (e) => {
    pointerDown = true;
    dragging = false;
    downX = e.clientX;
    downYaw = yawGoal;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (pointerDown) {
      const dx = e.clientX - downX;
      if (!dragging && Math.abs(dx) > 5) {
        dragging = true;
        frame.classList.add('is-dragging');
        setHot(null);
      }
      if (dragging) yawGoal = THREE.MathUtils.clamp(downYaw - dx * 0.006, -MAX_YAW, MAX_YAW);
      return;
    }
    if (e.pointerType === 'mouse') setHot(pick(e));
  });
  const release = (e: PointerEvent, click: boolean) => {
    if (!pointerDown) return;
    pointerDown = false;
    if (click && !dragging) {
      const id = pick(e);
      if (id) anchors.get(id)?.click();
    }
    dragging = false;
    frame.classList.remove('is-dragging');
    yawGoal = 0; // ease back to the front view
  };
  canvas.addEventListener('pointerup', (e) => release(e, true));
  canvas.addEventListener('pointercancel', (e) => release(e, false));
  canvas.addEventListener('pointerleave', () => !pointerDown && setHot(null));

  // ---- Loop ----
  const clock = new THREE.Timer();
  let frozenAt: number | null = null;
  let lastScreen = -1;
  let running = false;

  function step(t: number, dt: number) {
    // Critically damped spring toward the goal: smooth drag and ease-back.
    const k = dragging ? 120 : 28;
    const accel = k * (yawGoal - yaw) - 2 * Math.sqrt(k) * yawVel;
    yawVel += accel * dt;
    yaw += yawVel * dt;

    pose.update(t);
    pi.led.color.copy(Math.floor(t / 1.2) % 2 === 0 ? colors.led : colors.frame);
    if (Math.floor(t * SCREEN_FPS) !== lastScreen) {
      lastScreen = Math.floor(t * SCREEN_FPS);
      for (const [s, tex] of screens) {
        s.draw(t);
        tex.needsUpdate = true;
      }
    }
    placeCamera();
    renderer.render(scene, camera);
    if (view === 'scene') placeAnchors();
  }

  function renderNow() {
    step(frozenAt ?? clock.getElapsed(), 0);
  }

  function tick() {
    clock.update();
    const dt = Math.min(clock.getDelta(), 0.05);
    step(frozenAt ?? clock.getElapsed(), dt);
  }

  function setRunning(on: boolean) {
    if (on === running) return;
    running = on;
    renderer.setAnimationLoop(on ? tick : null);
    if (on) clock.update();
  }

  frame.prepend(canvas);
  renderNow();

  return {
    canvas,
    freeze(t) {
      frozenAt = t;
      lastScreen = -1;
    },
    setView(v) {
      view = v;
      const inScene = v === 'scene';
      // The avatar camera sits where the monitors are; keep their light, hide them.
      chair.visible = inScene;
      for (const m of Object.values(monitors)) m.group.visible = inScene;
      renderNow();
    },
    targetRects: () => Object.fromEntries([...anchors.keys()].map((id) => [id, rectOf(id)])),
    renderNow,
    setRunning,
  };
}
