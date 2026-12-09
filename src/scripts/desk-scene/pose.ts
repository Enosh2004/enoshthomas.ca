/*
 * Seats the avatar using its rig (it ships in an A-pose) and runs a subtle
 * idle: breathing, hands moving at the keyboard, and an occasional glance.
 * Rotations are given about world axes; the avatar faces +Z, so a negative
 * angle about X swings a limb forward.
 */
import * as THREE from 'three';

const X = new THREE.Vector3(1, 0, 0);
const Y = new THREE.Vector3(0, 1, 0);
const Z = new THREE.Vector3(0, 0, 1);
const deg = THREE.MathUtils.degToRad;

const _pq = new THREE.Quaternion();
const _q = new THREE.Quaternion();

/** Rotates a bone about a world-space axis. */
function rotateWorld(bone: THREE.Object3D, axis: THREE.Vector3, angle: number) {
  const parent = bone.parent;
  if (!parent) return;
  parent.updateWorldMatrix(true, false);
  parent.getWorldQuaternion(_pq);
  _q.setFromAxisAngle(axis, angle);
  // local' = parentWorld⁻¹ · q · parentWorld · local
  const m = _pq.clone().invert().multiply(_q).multiply(_pq);
  bone.quaternion.premultiply(m);
  bone.updateWorldMatrix(false, true);
}

type Bones = Record<string, THREE.Object3D>;

/** How far the avatar's root drops so the thighs rest on the seat. */
export const SEAT_DROP = 0.37;

export interface Pose {
  /** Applies the idle motion for time t (seconds). */
  update(t: number): void;
}

export function seat(root: THREE.Object3D): Pose {
  const bones: Bones = {};
  root.traverse((o) => {
    if ((o as THREE.Bone).isBone) bones[o.name] = o;
  });
  const b = (name: string) => {
    const bone = bones[name];
    if (!bone) throw new Error(`Avatar rig is missing the ${name} bone`);
    return bone;
  };

  root.updateMatrixWorld(true);

  // Torso: lean slightly toward the screens.
  rotateWorld(b('Spine02'), X, deg(6));
  rotateWorld(b('Spine'), X, deg(4));
  rotateWorld(b('Head'), X, deg(-6));

  // Legs: thighs forward onto the seat, shins down, feet flat.
  for (const side of ['Left', 'Right']) {
    const out = side === 'Left' ? 1 : -1;
    rotateWorld(b(`${side}UpLeg`), X, deg(-88));
    rotateWorld(b(`${side}UpLeg`), Y, deg(6 * out));
    rotateWorld(b(`${side}Leg`), X, deg(92));
    rotateWorld(b(`${side}Foot`), X, deg(-6));
  }

  // Arms: upper arms in and a little forward, forearms out to the keyboard.
  for (const side of ['Left', 'Right']) {
    const out = side === 'Left' ? 1 : -1;
    rotateWorld(b(`${side}Arm`), Z, deg(-10 * out));
    rotateWorld(b(`${side}Arm`), X, deg(-28));
    rotateWorld(b(`${side}ForeArm`), X, deg(-62));
    rotateWorld(b(`${side}ForeArm`), Y, deg(-14 * out));
    rotateWorld(b(`${side}Hand`), X, deg(8));
  }

  const animated = ['Spine01', 'Head', 'LeftForeArm', 'RightForeArm', 'LeftHand', 'RightHand'].map(b);
  const base = new Map(animated.map((bone) => [bone, bone.quaternion.clone()]));

  return {
    update(t) {
      for (const [bone, q] of base) bone.quaternion.copy(q);
      // Breathing: about one breath every 4.5 seconds.
      rotateWorld(b('Spine01'), X, deg(1.2) * Math.sin(t * 1.4));
      // A slow glance between the screens.
      rotateWorld(b('Head'), Y, deg(7) * Math.sin(t * 0.23) * Math.sin(t * 0.11));
      // Typing: small, out-of-step movements of each forearm and hand.
      rotateWorld(b('LeftForeArm'), X, deg(1.5) * Math.sin(t * 7.1));
      rotateWorld(b('RightForeArm'), X, deg(1.5) * Math.sin(t * 6.3 + 1.7));
      rotateWorld(b('LeftHand'), X, deg(4) * Math.max(0, Math.sin(t * 9.4)));
      rotateWorld(b('RightHand'), X, deg(4) * Math.max(0, Math.sin(t * 8.6 + 0.9)));
    },
  };
}
