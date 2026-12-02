import * as THREE from 'three';

/**
 * Final image pass on computers: the scene is drawn into an HDR buffer, bright parts (sun glints,
 * headlights, lamps, lit windows at night) get a soft bloom, then one shader tone-maps (same ACES
 * curve as the renderer), grades the colour (a touch more contrast and saturation, cool shadows,
 * warm highlights) and adds a light vignette. Phones skip it and render directly.
 */
const VERT = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

const BRIGHT = /* glsl */ `
uniform sampler2D tInput; uniform float threshold; uniform float exposure;
varying vec2 vUv;
void main() {
  vec3 c = texture2D(tInput, vUv).rgb * exposure;
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  float k = smoothstep(threshold, threshold * 2.2, l);
  gl_FragColor = vec4(c * k, 1.0);
}`;

/** 9-tap separable Gaussian. */
const BLUR = /* glsl */ `
uniform sampler2D tInput; uniform vec2 dir;
varying vec2 vUv;
void main() {
  vec3 s = texture2D(tInput, vUv).rgb * 0.2270270270;
  s += texture2D(tInput, vUv + dir * 1.3846153846).rgb * 0.3162162162;
  s += texture2D(tInput, vUv - dir * 1.3846153846).rgb * 0.3162162162;
  s += texture2D(tInput, vUv + dir * 3.2307692308).rgb * 0.0702702703;
  s += texture2D(tInput, vUv - dir * 3.2307692308).rgb * 0.0702702703;
  gl_FragColor = vec4(s, 1.0);
}`;

const FINAL = /* glsl */ `
uniform sampler2D tScene; uniform sampler2D tBloom;
uniform float exposure; uniform float bloom; uniform float vignette; uniform float saturation; uniform float contrast;
varying vec2 vUv;
vec3 RRTAndODTFit(vec3 v) { vec3 a = v * (v + 0.0245786) - 0.000090537; vec3 b = v * (0.983729 * v + 0.4329510) + 0.238081; return a / b; }
vec3 aces(vec3 c) {
  const mat3 I = mat3(vec3(0.59719, 0.07600, 0.02840), vec3(0.35458, 0.90834, 0.13383), vec3(0.04823, 0.01566, 0.83777));
  const mat3 O = mat3(vec3(1.60475, -0.10208, -0.00327), vec3(-0.53108, 1.10813, -0.07276), vec3(-0.07367, -0.00605, 1.07602));
  c *= exposure / 0.6;
  return clamp(O * RRTAndODTFit(I * c), 0.0, 1.0);
}
vec3 toSRGB(vec3 c) { return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
void main() {
  vec3 hdr = texture2D(tScene, vUv).rgb;
  vec3 c = aces(hdr) + texture2D(tBloom, vUv).rgb * bloom;
  c = toSRGB(clamp(c, 0.0, 1.0));
  // Grade in display space: saturation, an S-curve around mid grey, cool shadows / warm highlights.
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = mix(vec3(l), c, saturation);
  c = clamp((c - 0.5) * contrast + 0.5, 0.0, 1.0);
  c += vec3(-0.012, 0.0, 0.018) * (1.0 - l) + vec3(0.018, 0.008, -0.012) * l;
  vec2 d = vUv - 0.5;
  c *= 1.0 - vignette * smoothstep(0.35, 0.95, dot(d, d) * 2.2);
  gl_FragColor = vec4(c, 1.0);
}`;

export class PostFX {
  private readonly scene: THREE.WebGLRenderTarget;
  private readonly a: THREE.WebGLRenderTarget;
  private readonly b: THREE.WebGLRenderTarget;
  private readonly quad: THREE.Mesh;
  private readonly quadScene = new THREE.Scene();
  private readonly cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private readonly bright: THREE.ShaderMaterial;
  private readonly blur: THREE.ShaderMaterial;
  private readonly final: THREE.ShaderMaterial;

  constructor(private readonly renderer: THREE.WebGLRenderer) {
    const hdr = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
    this.scene = new THREE.WebGLRenderTarget(1, 1, { ...hdr, samples: 4, depthBuffer: true });
    this.a = new THREE.WebGLRenderTarget(1, 1, { ...hdr, depthBuffer: false });
    this.b = new THREE.WebGLRenderTarget(1, 1, { ...hdr, depthBuffer: false });
    const mat = (fragmentShader: string, uniforms: Record<string, THREE.IUniform>) =>
      new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader, uniforms, depthTest: false, depthWrite: false, toneMapped: false });
    this.bright = mat(BRIGHT, { tInput: { value: null }, threshold: { value: 1.15 }, exposure: { value: 1 } });
    this.blur = mat(BLUR, { tInput: { value: null }, dir: { value: new THREE.Vector2() } });
    this.final = mat(FINAL, {
      tScene: { value: this.scene.texture }, tBloom: { value: this.b.texture }, exposure: { value: 1 },
      bloom: { value: 0.42 }, vignette: { value: 0.32 }, saturation: { value: 1.1 }, contrast: { value: 1.07 },
    });
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.final);
    this.quad.frustumCulled = false;
    this.quadScene.add(this.quad);
    this.setSize();
  }

  setSize(): void {
    const size = this.renderer.getDrawingBufferSize(new THREE.Vector2());
    this.scene.setSize(size.x, size.y);
    const w = Math.max(1, Math.round(size.x / 4)), h = Math.max(1, Math.round(size.y / 4));
    this.a.setSize(w, h);
    this.b.setSize(w, h);
  }

  private pass(material: THREE.ShaderMaterial, target: THREE.WebGLRenderTarget | null): void {
    this.quad.material = material;
    this.renderer.setRenderTarget(target);
    this.renderer.render(this.quadScene, this.cam);
  }

  /** Draws `scene` from `camera` to the screen with the finishing pass. */
  render(scene: THREE.Scene, camera: THREE.Camera): void {
    const r = this.renderer;
    const exposure = r.toneMappingExposure;
    r.setRenderTarget(this.scene);
    r.render(scene, camera);
    // Bloom at quarter resolution: bright pass, then blur twice in each direction.
    this.bright.uniforms.tInput.value = this.scene.texture;
    this.bright.uniforms.exposure.value = exposure / 0.6;
    this.pass(this.bright, this.a);
    const texel = new THREE.Vector2(1 / this.a.width, 1 / this.a.height);
    for (const spread of [1, 2]) {
      this.blur.uniforms.tInput.value = this.a.texture;
      this.blur.uniforms.dir.value.set(texel.x * spread, 0);
      this.pass(this.blur, this.b);
      this.blur.uniforms.tInput.value = this.b.texture;
      this.blur.uniforms.dir.value.set(0, texel.y * spread);
      this.pass(this.blur, this.a);
    }
    this.final.uniforms.tBloom.value = this.a.texture;
    this.final.uniforms.exposure.value = exposure;
    this.pass(this.final, null);
  }
}
