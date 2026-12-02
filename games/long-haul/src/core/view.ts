import * as THREE from 'three';

/**
 * What the player can see right now, so traffic is only recycled or towed away off-screen.
 * "Seen" means inside the camera's view, or close enough to show in the mirrors.
 */
const frustum = new THREE.Frustum();
const matrix = new THREE.Matrix4();
const sphere = new THREE.Sphere();
const eye = new THREE.Vector3();
let ready = false;

/** Mirrors and the chase camera show everything this close, whatever the camera direction. */
const NEARBY = 320;

export function updateView(camera: THREE.Camera): void {
  camera.updateMatrixWorld();
  matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
  frustum.setFromProjectionMatrix(matrix);
  camera.getWorldPosition(eye);
  ready = true;
}

export function seen(x: number, y: number, z: number, radius = 8): boolean {
  if (!ready) return false;
  const d = Math.hypot(x - eye.x, z - eye.z);
  if (d < NEARBY) return true;
  if (d > 6000) return false;
  sphere.center.set(x, y, z);
  sphere.radius = radius;
  return frustum.intersectsSphere(sphere);
}
