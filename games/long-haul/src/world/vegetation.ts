import * as THREE from 'three';
import { PaintedTexture } from '../core/gfx';
import { seededRandom } from '../core/noise';

// Trees built the way games make foliage look real: a solid trunk and limbs, then dozens of
// alpha-tested cards carrying painted leaf clusters or needle sprays. Card normals point out from
// the crown's centre, so each crown is lit like one soft rounded mass instead of flat facets.
// Everything shares one texture atlas and one material, so each species stays one instanced draw.

/** Atlas layout: leaf cluster in the left half, needle spray in the right half, solid white corner. */
const ATLAS_W = 512, ATLAS_H = 256;
const LEAF: [number, number, number, number] = [0, 0, 0.484, 1]; // u0, v0, u1, v1
const NEEDLE: [number, number, number, number] = [0.5, 0, 1, 1];
const SOLID: [number, number] = [252 / ATLAS_W, 4 / ATLAS_H];

let atlas: THREE.Texture | null = null;

function foliageAtlas(): THREE.Texture {
  if (atlas) return atlas;
  const rnd = seededRandom(77);
  const tex = new PaintedTexture(ATLAS_W, ATLAS_H, (ctx) => {
    ctx.clearRect(0, 0, ATLAS_W, ATLAS_H);
    // Leaf cluster: a dense middle that thins to a ragged edge, so cards never show a square outline.
    for (let i = 0; i < 950; i++) {
      const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * 112 * (0.75 + rnd() * 0.35);
      const x = 124 + Math.cos(a) * d, y = 128 + Math.sin(a) * d;
      const l = 9 + rnd() * 7, w = l * (0.42 + rnd() * 0.15);
      const v = 120 + Math.floor(rnd() * 135 * (1 - d / 160));
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rnd() * Math.PI * 2);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.beginPath();
      ctx.moveTo(-l, 0);
      ctx.quadraticCurveTo(0, -w, l, 0);
      ctx.quadraticCurveTo(0, w, -l, 0);
      ctx.fill();
      ctx.strokeStyle = `rgba(0,0,0,.25)`; // the midrib
      ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.moveTo(-l * 0.8, 0); ctx.lineTo(l * 0.8, 0); ctx.stroke();
      ctx.restore();
    }
    // Twigs showing through.
    ctx.strokeStyle = 'rgb(70,60,52)';
    for (let i = 0; i < 7; i++) {
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(124, 128);
      const a = rnd() * Math.PI * 2;
      ctx.lineTo(124 + Math.cos(a) * 70, 128 + Math.sin(a) * 70); ctx.stroke();
    }
    // Needle spray: a twig along the card with side shoots, each covered in short needles.
    const ox = 256;
    const needles = (x0: number, y0: number, x1: number, y1: number, len: number, density: number) => {
      const n = Math.hypot(x1 - x0, y1 - y0) * density;
      for (let i = 0; i < n; i++) {
        const t = rnd();
        const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
        const a = Math.atan2(y1 - y0, x1 - x0) + (rnd() < 0.5 ? 1 : -1) * (0.6 + rnd() * 0.7);
        const L = len * (0.6 + rnd() * 0.6) * (1 - t * 0.35);
        const v = 110 + Math.floor(rnd() * 145);
        ctx.strokeStyle = `rgb(${v},${v},${v})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); ctx.stroke();
      }
    };
    ctx.strokeStyle = 'rgb(80,64,50)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(ox + 6, 128); ctx.lineTo(ox + 246, 128); ctx.stroke();
    for (let k = 0; k < 9; k++) {
      const x = ox + 30 + k * 24, side = k % 2 ? 1 : -1, len = 70 - k * 5;
      const x1 = x + len * 0.55, y1 = 128 + side * len;
      ctx.strokeStyle = 'rgb(80,64,50)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(x, 128); ctx.lineTo(x1, y1); ctx.stroke();
      needles(x, 128, x1, y1, 13, 1.3);
    }
    needles(ox + 6, 128, ox + 250, 128, 18, 1.5);
    // Solid corner for trunks and limbs.
    ctx.fillStyle = '#fff';
    ctx.fillRect(244, 0, 12, 12);
  });
  tex.texture.wrapS = tex.texture.wrapT = THREE.ClampToEdgeWrapping;
  atlas = tex.texture;
  return atlas;
}

/** The one material every tree uses (instance colours tint it per tree). */
export function foliageMaterial(): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ vertexColors: true, map: foliageAtlas(), alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.88, metalness: 0 });
}

/** Shadow material so tree shadows show the leaves' gaps, not the cards' squares. */
export function foliageDepthMaterial(): THREE.MeshDepthMaterial {
  return new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: foliageAtlas(), alphaTest: 0.42 });
}

/** Collects triangles with position, normal, uv and colour, then builds one geometry. */
class TreeBuilder {
  private readonly pos: number[] = [];
  private readonly nrm: number[] = [];
  private readonly uv: number[] = [];
  private readonly col: number[] = [];

  constructor(private readonly rnd: () => number) {}

  /** Adds an ordinary mesh (trunk, limb, inner mass) with its own smooth normals, on the solid patch. */
  solid(geo: THREE.BufferGeometry, colour: (y: number, x: number, z: number) => THREE.Color): void {
    const g = geo.index ? geo.toNonIndexed() : geo;
    if (!g.attributes.normal) g.computeVertexNormals();
    const p = g.attributes.position, n = g.attributes.normal;
    for (let i = 0; i < p.count; i++) {
      const c = colour(p.getY(i), p.getX(i), p.getZ(i));
      this.pos.push(p.getX(i), p.getY(i), p.getZ(i));
      this.nrm.push(n.getX(i), n.getY(i), n.getZ(i));
      this.uv.push(SOLID[0], SOLID[1]);
      this.col.push(c.r, c.g, c.b);
    }
  }

  /** A tapered limb from a to b. */
  limb(a: THREE.Vector3, b: THREE.Vector3, r0: number, r1: number, colour: THREE.Color): void {
    const dir = b.clone().sub(a);
    const len = dir.length();
    const g = new THREE.CylinderGeometry(r1, r0, len, 7, 1, true).translate(0, len / 2, 0);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize()));
    g.translate(a.x, a.y, a.z);
    this.solid(g, () => colour);
  }

  /**
   * One foliage card: centre c, half-axes u and v (the card's plane), texture rectangle `r`, and a
   * normal that leans from `n` (usually "out of the crown") so lighting is soft and rounded.
   */
  card(c: THREE.Vector3, u: THREE.Vector3, v: THREE.Vector3, r: [number, number, number, number], n: THREE.Vector3, colour: THREE.Color, flipU = false): void {
    const corners: Array<[number, number]> = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    const uvs = corners.map(([a, b]) => [((flipU ? -a : a) + 1) / 2, (b + 1) / 2] as [number, number]);
    const pts = corners.map(([a, b]) => c.clone().addScaledVector(u, a).addScaledVector(v, b));
    for (const k of [0, 1, 2, 0, 2, 3]) {
      const p = pts[k];
      // Each corner's normal also leans a little towards where that corner sits, for depth.
      const nn = n.clone().addScaledVector(p.clone().sub(c).normalize(), 0.25).normalize();
      this.pos.push(p.x, p.y, p.z);
      this.nrm.push(nn.x, nn.y, nn.z);
      this.uv.push(r[0] + (r[2] - r[0]) * uvs[k][0], r[1] + (r[3] - r[1]) * uvs[k][1]);
      this.col.push(colour.r, colour.g, colour.b);
    }
  }

  /** A clump of leaf cards filling a sphere, lit as part of a crown centred at `crown`. */
  clump(centre: THREE.Vector3, radius: number, cards: number, crown: THREE.Vector3, dark: number, light: number, size = 1): void {
    const rnd = this.rnd;
    for (let i = 0; i < cards; i++) {
      const dir = new THREE.Vector3(rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1).normalize();
      const p = centre.clone().addScaledVector(dir, radius * Math.cbrt(rnd()) * 0.85);
      const out = p.clone().sub(crown);
      const outLen = out.length() || 1;
      const nrm = out.normalize().add(new THREE.Vector3(0, 0.35, 0)).normalize();
      // Random card orientation.
      const a = new THREE.Vector3(rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1).normalize();
      const b = new THREE.Vector3(rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1).cross(a).normalize();
      const s = radius * (0.7 + rnd() * 0.35) * size;
      // Inside of the crown is shaded, the sunny top and rim are bright.
      const t = Math.min(1, Math.max(0, 0.35 + (p.y - crown.y) / (radius * 4) + Math.min(1, outLen / (radius * 2.2)) * 0.45 + (rnd() - 0.5) * 0.25));
      this.card(p, a.multiplyScalar(s), b.multiplyScalar(s), LEAF, nrm, new THREE.Color(dark).lerp(new THREE.Color(light), t), rnd() < 0.5);
    }
  }

  build(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nrm, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    g.computeBoundingSphere();
    return g;
  }
}

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const barkShade = (base: number) => (y: number, x: number, z: number) =>
  new THREE.Color(base).multiplyScalar(0.8 + 0.3 * Math.abs(Math.sin(y * 7.1 + x * 13 + z * 11)));

/**
 * Colorado spruce / fir: a straight trunk, a dark inner mass, and whorls of drooping needle
 * sprays that shrink to a spire. `slim` gives the narrow subalpine fir of the high country.
 */
export function pineGeometry(slim = false): THREE.BufferGeometry {
  const rnd = seededRandom(slim ? 11 : 12);
  const t = new TreeBuilder(rnd);
  const H = slim ? 15 : 12.5, W = slim ? 2.3 : 3.5;
  t.solid(new THREE.CylinderGeometry(0.1, 0.32, H * 0.95, 8, 1, true).translate(0, H * 0.475, 0), barkShade(0x4a3527));
  // Dark inner mass so the tree reads as dense from a distance.
  t.solid(new THREE.ConeGeometry(W * 0.55, H * 0.86, 9, 1, true).translate(0, H * 0.55, 0), (y) => new THREE.Color(slim ? 0x14261a : 0x182b1d).multiplyScalar(0.8 + (y / H) * 0.4));
  const dark = slim ? 0x1c3322 : 0x22382a, light = slim ? 0x5c7a4c : 0x7d9a85; // blue spruce is greyer
  const tiers = slim ? 15 : 12;
  for (let k = 0; k < tiers; k++) {
    const f = k / tiers;
    const y = 1.5 + f * (H - 2.6);
    const r = W * (1 - f) ** 0.95 + 0.35;
    const n = Math.max(5, Math.round(10 * (1 - f) + 4));
    const spin = rnd() * 6.28;
    for (let i = 0; i < n; i++) {
      const a = spin + (i / n) * Math.PI * 2 + rnd() * 0.3;
      const dir = V(Math.cos(a), 0, Math.sin(a));
      const droop = r * (0.25 + rnd() * 0.15);
      const tip = V(dir.x * r, y - droop, dir.z * r);
      const base = V(dir.x * 0.15, y + 0.1, dir.z * 0.15);
      const c = base.clone().add(tip).multiplyScalar(0.5);
      const along = tip.clone().sub(base).multiplyScalar(0.5);
      const side = V(-dir.z, 0, dir.x);
      const nrm = V(dir.x, 0.55, dir.z).normalize();
      const shade = Math.min(1, 0.35 + f * 0.45 + rnd() * 0.3);
      const col = new THREE.Color(dark).lerp(new THREE.Color(light), shade);
      const width = r * 0.42 + 0.35;
      // Two crossed cards per branch: one lying flat, one standing up, so it has volume from every side.
      t.card(c, along, side.clone().multiplyScalar(width), NEEDLE, nrm, col);
      t.card(c, along, V(0, width * 0.7, 0).addScaledVector(side, 0.15), NEEDLE, nrm, col.clone().multiplyScalar(0.9));
    }
  }
  // Leader at the top.
  t.card(V(0, H + 0.2, 0), V(0, 0.9, 0), V(0.45, 0, 0), NEEDLE, V(0, 1, 0), new THREE.Color(light));
  t.card(V(0, H + 0.2, 0), V(0, 0.9, 0), V(0, 0, 0.45), NEEDLE, V(0, 1, 0), new THREE.Color(light));
  return t.build();
}

/** A broadleaf shade tree (cottonwood / elm): a forked trunk and limbs carrying a clumped crown. */
export function broadleafGeometry(): THREE.BufferGeometry {
  const rnd = seededRandom(21);
  const t = new TreeBuilder(rnd);
  const bark = new THREE.Color(0x5a4a3c);
  t.solid(new THREE.CylinderGeometry(0.26, 0.48, 3.8, 9, 3, true).translate(0, 1.9, 0), barkShade(0x5a4a3c));
  const crown = V(0, 7.6, 0);
  const tips: Array<[number, number, number]> = [[2.6, 6.6, 0.6], [-2.3, 6.8, -1.0], [0.4, 7.8, 2.4], [-0.6, 8.0, -2.4], [0.2, 9.0, 0], [1.9, 8.6, -1.6], [-2.0, 8.4, 1.6]];
  for (const [x, y, z] of tips) {
    const mid = V(x * 0.45, 3.6 + (y - 3.6) * 0.45, z * 0.45);
    t.limb(V(0, 3.4, 0), mid, 0.24, 0.15, bark);
    t.limb(mid, V(x, y, z), 0.15, 0.06, bark);
  }
  const blobs: Array<[number, number, number, number]> = [[0, 8.0, 0, 2.9], [2.7, 6.9, 0.7, 2.3], [-2.5, 7.1, -1.0, 2.4], [0.5, 8.4, 2.6, 2.2], [-0.7, 8.6, -2.5, 2.2],
    [1.9, 9.0, -1.5, 2.0], [-2.0, 8.5, 1.7, 2.0], [0, 10.1, 0, 2.0], [1.3, 6.0, 2.1, 1.7], [-1.5, 5.9, -2.2, 1.7], [2.4, 7.6, 2.0, 1.6], [-2.6, 7.2, 1.0, 1.6]];
  for (const [x, y, z, r] of blobs) t.clump(V(x, y, z), r, 11, crown, 0x253d17, 0x86a24a);
  return t.build();
}

/** Quaking aspen, Colorado's signature tree: a slim white trunk with dark scars and a light, airy crown. */
export function aspenGeometry(): THREE.BufferGeometry {
  const rnd = seededRandom(31);
  const t = new TreeBuilder(rnd);
  t.solid(new THREE.CylinderGeometry(0.11, 0.2, 9.5, 9, 6, true).translate(0, 4.75, 0),
    (y, x) => (Math.sin(y * 5.3 + x * 20) > 0.8 ? new THREE.Color(0x2a2622) : new THREE.Color(0xe2dfd2).multiplyScalar(0.92 + 0.08 * Math.sin(y * 13))));
  const crown = V(0, 8, 0);
  const bark = new THREE.Color(0xcfcabc);
  for (const [x, y, z] of [[0.9, 7.4, 0.4], [-0.8, 7.7, -0.5], [0.3, 9.4, -0.6], [-0.4, 6.8, 0.9]]) t.limb(V(0, 5.8, 0), V(x, y, z), 0.07, 0.03, bark);
  const blobs: Array<[number, number, number, number]> = [[0, 8.5, 0, 1.8], [0.9, 7.3, 0.4, 1.4], [-0.9, 7.6, -0.5, 1.4], [0.2, 9.9, 0.2, 1.3], [-0.3, 6.7, 0.8, 1.2], [0.5, 8.8, -1.0, 1.2]];
  for (const [x, y, z, r] of blobs) t.clump(V(x, y, z), r, 9, crown, 0x4f6b22, 0xb8c656, 0.85);
  return t.build();
}

export function bushGeometry(): THREE.BufferGeometry {
  const rnd = seededRandom(41);
  const t = new TreeBuilder(rnd);
  const crown = V(0, 0.5, 0);
  for (const [x, y, z, r] of [[0, 0.65, 0, 0.95], [0.75, 0.5, 0.3, 0.75], [-0.65, 0.55, -0.2, 0.8], [0.1, 0.45, -0.75, 0.65], [-0.2, 0.45, 0.7, 0.6]] as Array<[number, number, number, number]>) {
    t.clump(V(x, y, z), r, 7, crown, 0x2b4220, 0x6f8a45, 0.9);
  }
  return t.build();
}
