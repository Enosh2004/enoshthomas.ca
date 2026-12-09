/*
 * Desk, monitors, chair and desk props, built from simple shapes so they
 * need no third-party models (and no licences). Units are metres; the avatar
 * sits at the origin facing +Z, so from the camera behind him screen-left is +X.
 */
import * as THREE from 'three';

export interface PropColors {
  frame: THREE.Color;
  desk: THREE.Color;
  deskEdge: THREE.Color;
  chair: THREE.Color;
  screen: THREE.Color;
  led: THREE.Color;
}

export interface Monitor {
  group: THREE.Group;
  /** The screen surface: raycast target and texture holder. */
  screen: THREE.Mesh;
  /** Where the monitor's light sits, in world space. */
  lightAt: THREE.Vector3;
}

export const DESK_TOP = 0.74;
export const SCREEN_SIZE = { w: 0.6, h: 0.375 };

function standard(color: THREE.Color, roughness = 0.7, metalness = 0.1) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}

/** Turns an object at (x, z) to face the person at the origin. */
function faceOrigin(obj: THREE.Object3D) {
  obj.rotation.y = Math.atan2(-obj.position.x, -obj.position.z);
}

export function buildDesk(c: PropColors): THREE.Group {
  const g = new THREE.Group();
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.04, 0.72), standard(c.deskEdge, 0.55));
  top.position.set(0, DESK_TOP - 0.02, 0.74);
  g.add(top);
  const legMat = standard(c.desk, 0.6, 0.3);
  for (const x of [-0.9, 0.9]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.05, DESK_TOP - 0.04, 0.62), legMat);
    leg.position.set(x, (DESK_TOP - 0.04) / 2, 0.74);
    g.add(leg);
  }
  // Keyboard and mouse
  const kb = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.02, 0.14), standard(c.frame, 0.5));
  kb.position.set(0, DESK_TOP + 0.01, 0.5);
  kb.rotation.x = 0.04;
  g.add(kb);
  const mouse = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.04, 4, 10), standard(c.frame, 0.4));
  mouse.rotation.x = Math.PI / 2;
  mouse.scale.set(1, 1, 0.6);
  mouse.position.set(-0.33, DESK_TOP + 0.013, 0.5);
  g.add(mouse);
  return g;
}

export function buildMonitor(c: PropColors, x: number, z: number, y = 1.16): Monitor {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  faceOrigin(group);

  const frameMat = standard(c.frame, 0.45, 0.4);
  const { w, h } = SCREEN_SIZE;
  const bezel = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, h + 0.04, 0.03), frameMat);
  bezel.position.y = y;
  group.add(bezel);

  // The plane faces +Z locally, which faceOrigin() turns toward the person.
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({ color: c.screen, toneMapped: false }),
  );
  screen.position.set(0, y, 0.016);
  group.add(screen);

  const neck = new THREE.Mesh(new THREE.BoxGeometry(0.05, y - DESK_TOP - 0.1, 0.03), frameMat);
  neck.position.set(0, (y + DESK_TOP) / 2 - 0.05, -0.04);
  group.add(neck);
  const foot = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.012, 0.16), frameMat);
  foot.position.set(0, DESK_TOP + 0.006, -0.03);
  group.add(foot);

  group.updateMatrixWorld(true);
  const lightAt = new THREE.Vector3(0, y, 0.35).applyMatrix4(group.matrixWorld);
  return { group, screen, lightAt };
}

export function buildChair(c: PropColors): THREE.Group {
  const g = new THREE.Group();
  const mat = standard(c.chair, 0.85);
  const metal = standard(c.frame, 0.4, 0.6);
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.08, 0.48), mat);
  seat.position.set(0, 0.44, 0.02);
  g.add(seat);
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.36, 0.07), mat);
  back.position.set(0, 0.74, -0.24);
  back.rotation.x = -0.12;
  g.add(back);
  const spine = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.32, 0.03), metal);
  spine.position.set(0, 0.52, -0.25);
  g.add(spine);
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.3, 12), metal);
  post.position.set(0, 0.25, 0.02);
  g.add(post);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.025, 0.04), metal);
    arm.position.set(Math.cos(a) * 0.15, 0.08, 0.02 + Math.sin(a) * 0.15);
    arm.rotation.y = -a;
    g.add(arm);
    const wheel = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 8), metal);
    wheel.position.set(Math.cos(a) * 0.29, 0.03, 0.02 + Math.sin(a) * 0.29);
    g.add(wheel);
  }
  return g;
}

/** A small four-wheeled rover with a lidar puck: the maze robot. */
export function buildRover(c: PropColors): THREE.Group {
  const g = new THREE.Group();
  const body = standard(c.frame, 0.5, 0.3);
  const dark = standard(c.desk, 0.9);
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 0.18), body);
  chassis.position.y = 0.045;
  g.add(chassis);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.02, 0.12), dark);
  deck.position.y = 0.075;
  g.add(deck);
  const lidar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.03, 20), body);
  lidar.position.set(0, 0.1, 0.02);
  g.add(lidar);
  for (const [x, z] of [[-0.08, -0.06], [0.08, -0.06], [-0.08, 0.06], [0.08, 0.06]]) {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.022, 16), dark);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(x, 0.03, z);
    g.add(wheel);
  }
  return g;
}

/** Raspberry Pi in a case, with a status LED the scene blinks. */
export function buildPi(c: PropColors): { group: THREE.Group; led: THREE.MeshBasicMaterial } {
  const g = new THREE.Group();
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.03, 0.065), standard(c.frame, 0.5, 0.2));
  box.position.y = 0.015;
  g.add(box);
  const led = new THREE.MeshBasicMaterial({ color: c.led, toneMapped: false });
  const dot = new THREE.Mesh(new THREE.SphereGeometry(0.005, 8, 6), led);
  dot.position.set(0.035, 0.031, -0.025);
  g.add(dot);
  return { group: g, led };
}

export function buildMug(c: PropColors): THREE.Group {
  const g = new THREE.Group();
  const mat = standard(c.deskEdge, 0.4, 0.05);
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.036, 0.1, 20, 1, true), mat);
  cup.material.side = THREE.DoubleSide;
  cup.position.y = 0.05;
  g.add(cup);
  const bottom = new THREE.Mesh(new THREE.CircleGeometry(0.036, 20), mat);
  bottom.rotation.x = -Math.PI / 2;
  bottom.position.y = 0.004;
  g.add(bottom);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.007, 8, 16, Math.PI), mat);
  handle.rotation.z = -Math.PI / 2;
  handle.position.set(0.04, 0.05, 0);
  g.add(handle);
  return g;
}

/** A faint pool of monitor light on the floor, fading to nothing. */
export function buildFloorGlow(color: string): THREE.Mesh {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, color);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 3.2),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }),
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(0, 0.001, 0.5);
  return mesh;
}
