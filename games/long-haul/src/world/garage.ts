import * as THREE from 'three';
import { BRAND_SKY, LOGO_ASPECT, logoImage, logoReady } from '../core/brand';
import { FONT, MAT, PaintedTexture, standard } from '../core/gfx';
import { TRACTOR_WHEELS, tractorBody } from '../vehicles/models';
import { wheelParts } from '../core/gfx';

/**
 * The main-menu backdrop: a red American conventional tractor turning slowly on a turntable in a
 * clean, professional workshop. Polished epoxy floor (with the classic showroom reflection: a
 * mirrored copy of the truck under a glossy, semi-transparent floor), ribbed dark walls with a lit
 * LogistMate sign, rows of ceiling light panels, tool chests, tyre racks, drums and a workbench.
 * It is its own scene with its own camera, drawn instead of the world while the menu is up.
 */
export class Garage {
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(34, 1, 0.1, 200);
  private readonly turntable = new THREE.Group();
  private readonly mirror = new THREE.Group();
  private t = 0;

  constructor(renderer: THREE.WebGLRenderer) {
    const s = this.scene;
    s.background = new THREE.Color(0x0b0f17);
    s.fog = new THREE.Fog(0x0b0f17, 30, 70);

    this.buildRoom();
    // Reflections on the paint and chrome come from the room itself (its light panels and sign).
    const pmrem = new THREE.PMREMGenerator(renderer);
    s.environment = pmrem.fromScene(s, 0.03).texture;
    pmrem.dispose();

    this.buildTurntable();
    this.buildTruck();
    this.buildLights();
  }

  // ---------------------------------------------------------------- room

  private buildRoom(): void {
    const s = this.scene;
    const W = 46, D = 40, H = 10;

    // Polished grey epoxy, slightly see-through so the mirrored truck below reads as a reflection.
    const floorTex = new PaintedTexture(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#5d636b'; ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 9000; i++) {
        const v = 80 + Math.random() * 40;
        ctx.fillStyle = `rgba(${v},${v + 4},${v + 10},${Math.random() * 0.25})`;
        ctx.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 2);
      }
      ctx.strokeStyle = 'rgba(20,24,30,.55)'; ctx.lineWidth = 3; // saw-cut joints every 6 m
      ctx.strokeRect(0, 0, w, h);
    });
    floorTex.texture.wrapS = floorTex.texture.wrapT = THREE.RepeatWrapping;
    floorTex.texture.repeat.set(W / 6, D / 6);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshStandardMaterial({
      map: floorTex.texture, roughness: 0.18, metalness: 0.1, transparent: true, opacity: 0.86,
    }));
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    floor.renderOrder = 1;
    s.add(floor);
    // Below the glossy floor: a dark base so only the mirrored truck shows through.
    const base = new THREE.Mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshBasicMaterial({ color: 0x1a1e25 }));
    base.rotation.x = -Math.PI / 2;
    base.position.y = -4.6;
    s.add(base);

    // Safety markings: yellow walkway lines and a hatched border around the turntable.
    const lines = new PaintedTexture(1024, 1024, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(244,196,48,.85)'; ctx.lineWidth = 7;
      const k = w / W;
      ctx.beginPath(); ctx.arc(w / 2, h / 2, 7.4 * k, 0, Math.PI * 2); ctx.stroke();
      for (let a = 0; a < Math.PI * 2; a += Math.PI / 28) {
        ctx.beginPath();
        ctx.moveTo(w / 2 + Math.cos(a) * 7.4 * k, h / 2 + Math.sin(a) * 7.4 * k);
        ctx.lineTo(w / 2 + Math.cos(a + 0.06) * 8.1 * k, h / 2 + Math.sin(a + 0.06) * 8.1 * k);
        ctx.stroke();
      }
      ctx.lineWidth = 9;
      for (const x of [-15.5, 15.5]) { ctx.beginPath(); ctx.moveTo(w / 2 + x * k, 0); ctx.lineTo(w / 2 + x * k, h); ctx.stroke(); }
    });
    const marks = new THREE.Mesh(new THREE.PlaneGeometry(W, W), new THREE.MeshStandardMaterial({ map: lines.texture, transparent: true, roughness: 0.4, depthWrite: false }));
    marks.rotation.x = -Math.PI / 2;
    marks.position.y = 0.01;
    marks.renderOrder = 2;
    s.add(marks);

    // Walls: dark steel panels with vertical ribs and a light skirting.
    const wallTex = new PaintedTexture(512, 512, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#1b222d'); g.addColorStop(1, '#2a323e');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x += 32) {
        ctx.fillStyle = 'rgba(255,255,255,.05)'; ctx.fillRect(x, 0, 3, h);
        ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(x + 3, 0, 2, h);
      }
      ctx.fillStyle = '#3a4350'; ctx.fillRect(0, h - 26, w, 26);
    });
    wallTex.texture.wrapS = THREE.RepeatWrapping;
    wallTex.texture.repeat.set(W / 8, 1);
    const wallMat = new THREE.MeshStandardMaterial({ map: wallTex.texture, roughness: 0.55, metalness: 0.35, side: THREE.DoubleSide });
    const wall = (w: number, x: number, z: number, ry: number) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, H), wallMat);
      m.position.set(x, H / 2, z);
      m.rotation.y = ry;
      m.receiveShadow = true;
      s.add(m);
    };
    wall(W, 0, -D / 2, 0);
    wall(D, -W / 2, 0, Math.PI / 2);
    wall(D, W / 2, 0, -Math.PI / 2);
    wall(W, 0, D / 2, Math.PI);

    // Ceiling with steel trusses and rows of bright LED panels.
    const ceil = new THREE.Mesh(new THREE.PlaneGeometry(W, D), standard(0x10141b, 0.9));
    ceil.rotation.x = Math.PI / 2;
    ceil.position.y = H;
    s.add(ceil);
    const panelMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 1, 1).multiplyScalar(3.2) });
    const panelGeo = new THREE.BoxGeometry(5.2, 0.08, 0.7);
    const truss = standard(0x2b313a, 0.5, 0.6);
    for (let z = -15; z <= 15; z += 5) {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(W, 0.35, 0.25), truss);
      beam.position.set(0, H - 0.4, z + 2.5);
      s.add(beam);
      for (const x of [-12, -4, 4, 12]) {
        const p = new THREE.Mesh(panelGeo, panelMat);
        p.position.set(x, H - 0.7, z);
        s.add(p);
      }
    }

    // The back-wall sign: the LogistMate logo on a lit white plate, with a blue light line under it.
    const signTex = new PaintedTexture(1024, Math.round(1024 / 3.2), (ctx, w, h) => {
      ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h);
    });
    const paintSign = () => signTex.paint((ctx, w, h) => {
      ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h);
      const lh = h * 0.42, lw = lh * LOGO_ASPECT;
      ctx.drawImage(logoImage, (w - lw) / 2, h * 0.16, lw, lh);
      ctx.fillStyle = '#25225c'; ctx.font = FONT(800, h * 0.13); ctx.textAlign = 'center';
      ctx.fillText('FLEET SERVICE CENTER', w / 2, h * 0.84);
    });
    void logoReady.then(paintSign);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 3), new THREE.MeshStandardMaterial({
      map: signTex.texture, emissive: 0xffffff, emissiveMap: signTex.texture, emissiveIntensity: 0.9, roughness: 0.4,
    }));
    sign.position.set(0, 6.4, -D / 2 + 0.06);
    s.add(sign);
    const strip = new THREE.Mesh(new THREE.BoxGeometry(14, 0.08, 0.08), new THREE.MeshBasicMaterial({ color: new THREE.Color(BRAND_SKY).multiplyScalar(2.5) }));
    strip.position.set(0, 4.6, -D / 2 + 0.1);
    s.add(strip);

    this.buildProps();
  }

  /** Workshop furniture along the walls. */
  private buildProps(): void {
    const s = this.scene;
    const red = standard(0xb3121a, 0.35, 0.4), black = standard(0x15181d, 0.5, 0.3), steel = MAT.steel;
    const add = (m: THREE.Mesh, x: number, y: number, z: number, ry = 0) => {
      m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = m.receiveShadow = true; s.add(m); return m;
    };
    // Roller tool chests with drawer lines.
    const drawers = new PaintedTexture(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#b3121a'; ctx.fillRect(0, 0, w, h);
      for (let y = 18; y < h; y += 30) { ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fillRect(0, y, w, 3); ctx.fillStyle = '#d7dbe0'; ctx.fillRect(w * 0.3, y + 10, w * 0.4, 4); }
    });
    const chestMat = [red, red, black, black, new THREE.MeshStandardMaterial({ map: drawers.texture, roughness: 0.35, metalness: 0.4 }), red];
    for (const [x, ry] of [[-18, 0], [-14.6, 0], [15, 0]] as const) add(new THREE.Mesh(new THREE.BoxGeometry(3, 1.7, 0.9), chestMat), x, 0.95, -19.2, ry);
    // Workbench with a pegboard.
    add(new THREE.Mesh(new THREE.BoxGeometry(5, 0.12, 1.1), standard(0x6b4a2f, 0.6)), 9, 1.0, -19.2);
    add(new THREE.Mesh(new THREE.BoxGeometry(5, 0.95, 1.0), black), 9, 0.48, -19.2);
    const peg = new PaintedTexture(256, 128, (ctx, w, h) => {
      ctx.fillStyle = '#c9ced6'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#8b939e'; for (let y = 6; y < h; y += 12) for (let x = 6; x < w; x += 12) ctx.fillRect(x, y, 2, 2);
      ctx.fillStyle = '#20252c'; for (let i = 0; i < 9; i++) ctx.fillRect(18 + i * 26, 24 + (i % 3) * 18, 6, 40);
    });
    add(new THREE.Mesh(new THREE.PlaneGeometry(5, 2.2), new THREE.MeshStandardMaterial({ map: peg.texture, roughness: 0.7 })), 9, 2.4, -19.9);
    // Tyre racks.
    const tyre = new THREE.TorusGeometry(0.48, 0.2, 12, 28);
    const rubber = standard(0x121417, 0.9);
    for (let i = 0; i < 6; i++) for (let k = 0; k < 2; k++) add(new THREE.Mesh(tyre, rubber), -22.4 + k * 0.05, 0.7 + k * 1.5, -12 + i * 0.5, Math.PI / 2);
    add(new THREE.Mesh(new THREE.BoxGeometry(0.1, 3, 3.6), steel), -22.9, 1.5, -10.8);
    // Oil drums, a hydraulic lift column, traffic cones.
    const drum = new THREE.CylinderGeometry(0.42, 0.42, 1.25, 24);
    [[19, -14, 0x1f3f75], [19.9, -14.3, 0x1f3f75], [19.4, -13.3, 0xd9a400]].forEach(([x, z, c]) => add(new THREE.Mesh(drum, standard(c, 0.45, 0.5)), x, 0.62, z));
    add(new THREE.Mesh(new THREE.BoxGeometry(0.6, 4.2, 0.6), standard(0xd9a400, 0.5, 0.3)), 21.5, 2.1, 6);
    add(new THREE.Mesh(new THREE.BoxGeometry(0.6, 4.2, 0.6), standard(0xd9a400, 0.5, 0.3)), 21.5, 2.1, 12);
    const cone = new THREE.ConeGeometry(0.26, 0.75, 16);
    const orange = standard(0xf26b1d, 0.6);
    for (const [x, z] of [[-9, 8.5], [-10.2, 9.3], [10.5, 9]]) add(new THREE.Mesh(cone, orange), x, 0.38, z);
  }

  // ---------------------------------------------------------------- turntable and truck

  private buildTurntable(): void {
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(6.6, 6.7, 0.16, 96), new THREE.MeshStandardMaterial({ color: 0x2a2f37, roughness: 0.3, metalness: 0.8 }));
    disc.position.y = 0.08;
    disc.receiveShadow = true;
    this.turntable.add(disc);
    // Diamond-plate ring and a glowing LED edge in the brand blue.
    const ring = new THREE.Mesh(new THREE.TorusGeometry(6.62, 0.05, 8, 160), new THREE.MeshBasicMaterial({ color: new THREE.Color(BRAND_SKY).multiplyScalar(1.8) }));
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.16;
    this.scene.add(ring);
    const glow = ring.clone();
    glow.position.y = -0.16;
    this.mirror.add(glow);
    this.scene.add(this.turntable);
  }

  private buildTruck(): void {
    const make = () => {
      const truck = tractorBody(0xb3121a).build();
      for (const [x, z, steered] of TRACTOR_WHEELS) {
        const w = wheelParts(0.53, steered ? 0.38 : 0.6).build();
        w.position.set(x, 0.53, z);
        truck.add(w);
      }
      // Centre the tractor on the turntable.
      const box = new THREE.Box3().setFromObject(truck);
      const c = box.getCenter(new THREE.Vector3());
      truck.position.set(-c.x, 0.16, -c.z);
      truck.traverse((o) => { if (o instanceof THREE.Mesh) { o.castShadow = true; o.receiveShadow = true; } });
      const holder = new THREE.Group();
      holder.add(truck);
      return holder;
    };
    this.turntable.add(make());
    // The reflection: the same truck upside down under the glossy floor.
    const reflected = make();
    reflected.traverse((o) => { if (o instanceof THREE.Mesh) o.castShadow = false; });
    this.mirror.add(reflected);
    this.mirror.scale.y = -1;
    this.scene.add(this.mirror);
  }

  private buildLights(): void {
    const s = this.scene;
    s.add(new THREE.HemisphereLight(0xcfd8e6, 0x1b2029, 0.35));
    // Key light from above-front, casting the truck's shadow on the turntable.
    const key = new THREE.SpotLight(0xffffff, 900, 40, Math.PI / 5, 0.55, 1.6);
    key.position.set(6, 9.4, 8);
    key.target.position.set(0, 1, 0);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.bias = -0.0004;
    key.shadow.camera.near = 2;
    key.shadow.camera.far = 30;
    s.add(key, key.target);
    // Fill and rim lights for the paint highlights.
    const fill = new THREE.SpotLight(0xdfe8ff, 380, 40, Math.PI / 4, 0.7, 1.6);
    fill.position.set(-9, 8, 4);
    fill.target.position.set(0, 1, 0);
    s.add(fill, fill.target);
    const rim = new THREE.SpotLight(0x9fd8ff, 520, 40, Math.PI / 5, 0.6, 1.6);
    rim.position.set(0, 9, -12);
    rim.target.position.set(0, 1.5, 0);
    s.add(rim, rim.target);
  }

  // ---------------------------------------------------------------- per frame

  resize(width: number, height: number): void {
    this.camera.aspect = width / height;
    // Push the truck to the right of the frame, clear of the menu on the left (not on narrow screens).
    const shift = width > 900 ? -width * 0.14 : 0;
    this.camera.setViewOffset(width, height, shift, 0, width, height);
    this.camera.updateProjectionMatrix();
  }

  update(dt: number): void {
    this.t += dt;
    const spin = this.t * 0.16;
    this.turntable.rotation.y = spin;
    this.mirror.rotation.y = spin;
    // A slow cinematic drift: low three-quarter view, easing in and out.
    const a = 0.62 + Math.sin(this.t * 0.07) * 0.22;
    const r = 18 + Math.sin(this.t * 0.11) * 1.1; // close enough that the truck fills its side of the screen
    this.camera.position.set(Math.sin(a) * r, 2.5 + Math.sin(this.t * 0.09) * 0.45, Math.cos(a) * r); // low, heroic angle
    this.camera.lookAt(0, 2.55, 0); // truck sits low in the frame, clear of the profile card
  }
}
