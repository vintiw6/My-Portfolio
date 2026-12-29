import * as THREE from "three";
import { daylight } from "@/lib/daylight";

/* ---------- Land ---------- */

const bump = (x: number, z: number, cx: number, cz: number, rx: number, rz: number) =>
  Math.exp(-(((x - cx) / rx) ** 2 + ((z - cz) / rz) ** 2));

function height(x: number, z: number) {
  const far = Math.min(1, Math.max(0, (-z - 130) / 100));
  return (
    6.2 * bump(x, z, -17, -58, 36, 25) +
    8.5 * bump(x, z, 50, -104, 40, 30) +
    far * far * (3 - 2 * far) * (9 + 4 * Math.sin(x * 0.021 + 1) + 2.5 * Math.sin(x * 0.047)) +
    0.3 * Math.sin(x * 0.13 + z * 0.07) +
    0.22 * Math.sin(z * 0.17 - x * 0.05)
  );
}

function normal(x: number, z: number, out: THREE.Vector3) {
  const e = 0.4;
  return out.set(height(x - e, z) - height(x + e, z), 2 * e, height(x, z - e) - height(x, z + e)).normalize();
}

/** Small repeatable random generator, so the field is the same on every visit. */
function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Tileable smooth noise, 64 cells across. Clouds, wind and cloud shadows all read from it. */
function noiseTexture() {
  const cells = 64, size = 512, step = size / cells;
  const rnd = random(7);
  const grid = Float32Array.from({ length: cells * cells }, rnd);
  const data = new Uint8Array(size * size);
  const at = (x: number, y: number) => grid[(y % cells) * cells + (x % cells)];
  const ease = (v: number) => v * v * (3 - 2 * v);
  for (let y = 0; y < size; y++) {
    const gy = Math.floor(y / step), fy = ease((y % step) / step);
    for (let x = 0; x < size; x++) {
      const gx = Math.floor(x / step), fx = ease((x % step) / step);
      const a = at(gx, gy) * (1 - fx) + at(gx + 1, gy) * fx;
      const b = at(gx, gy + 1) * (1 - fx) + at(gx + 1, gy + 1) * fx;
      data[y * size + x] = (a * (1 - fy) + b * fy) * 255;
    }
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RedFormat);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = tex.minFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

/* ---------- Shaders. Colours are plain sRGB throughout. ---------- */

const COMMON = /* glsl */ `
  uniform sampler2D uNoise;
  uniform float uTime, uNight, uBroad;
  uniform vec3 uTop, uLow, uSunCol, uLit, uDeep, uCloud, uShade, uSun, uLight;
  float noise(vec2 p) { return texture2D(uNoise, p / 64.0).r; }

  vec3 grassColour(vec2 p, vec3 n) {
    float passing = smoothstep(0.36, 0.62, noise(p * 0.028 + vec2(uTime * 0.018, 3.0)));
    float patches = noise(p * 0.09 + 11.0) * 0.6 + noise(p * 0.33) * 0.4;
    float sun = clamp(dot(n, uLight) * 0.7 + 0.38, 0.0, 1.0);
    float k = sun * mix(0.5, 1.0, passing) * mix(0.72, 1.18, patches);
    return mix(uDeep, uLit, clamp(k, 0.0, 1.0));
  }
  vec3 haze(vec3 c, float d) {
    return mix(c, mix(uLow, uTop, 0.18), 1.0 - exp(-d * d * 0.00003));
  }
`;

const SKY_VERT = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SKY_FRAG = /* glsl */ `
  ${COMMON}
  varying vec3 vDir;
  uniform vec3 uMoon;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

  float puff(vec2 p) {
    float f = noise(p) * 0.5;
    f += noise(p * 2.03 + 17.0) * 0.26;
    f += noise(p * 4.1 + 5.0) * 0.135;
    f += noise(p * 8.3 + 31.0) * 0.07;
    f += noise(p * 16.9 + 9.0) * 0.035;
    return f;
  }

  void main() {
    vec3 d = normalize(vDir);
    float y = max(d.y, 0.0);
    vec3 c = mix(uLow, uTop, 1.0 - exp(-y * 5.2));

    float s = max(dot(d, uSun), 0.0);
    float up = smoothstep(-0.14, 0.02, uSun.y);
    c += uSunCol * (pow(s, 5.0) * 0.10 + pow(s, 40.0) * 0.22) * up;

    if (uNight > 0.2) {
      vec2 g = d.xz / (d.y + 0.35) * 46.0;
      vec2 id = floor(g);
      float r = hash(id);
      vec2 o = vec2(hash(id + 3.1), hash(id + 7.7)) * 0.6 + 0.2;
      float star = smoothstep(0.075 * r, 0.0, length(fract(g) - o)) * step(0.8, r);
      star *= 0.7 + 0.3 * sin(uTime * 1.3 + r * 90.0);
      c += star * vec3(0.95, 0.96, 1.0) * smoothstep(0.2, 1.0, uNight) * smoothstep(0.03, 0.2, d.y);
      float m = dot(d, uMoon);
      float moonUp = smoothstep(0.45, 1.0, uNight);
      c += vec3(0.55, 0.62, 0.95) * (pow(max(m, 0.0), 60.0) * 0.22) * moonUp;
      c = mix(c, vec3(0.98, 0.96, 0.88) - noise(d.xy * 90.0) * 0.1, smoothstep(0.99962, 0.99974, m) * moonUp);
    }

    float cloud = 0.0;
    if (d.y > 0.005) {
      vec2 p = d.xz / (d.y + 0.21) * 1.9 + vec2(uTime * 0.012, uTime * 0.003);
      float cover = 0.47 + (noise(p * 0.32 + 2.0) - 0.5) * -0.26;
      float n = puff(p);
      float body = smoothstep(cover, cover + 0.13, n);
      float toSun = puff(p + normalize(uLight.xz + 0.001) * 0.16);
      float lit = clamp(0.62 + (n - toSun) * 3.4 - (n - cover) * 0.55, 0.0, 1.0);
      vec3 cc = mix(uShade, uCloud, lit);
      cc += uSunCol * pow(s, 8.0) * 0.18 * up;
      cloud = body * 0.94 * smoothstep(0.015, 0.13, d.y);
      c = mix(c, cc, cloud);
    }
    // The sun shines through thin cloud, so its edge is never cut off.
    c = mix(c, vec3(1.0, 0.95, 0.84), smoothstep(0.99945, 0.99965, s) * up * (1.0 - cloud * 0.35));
    c += (hash(gl_FragCoord.xy) - 0.5) / 160.0;
    gl_FragColor = vec4(c, 1.0);
  }
`;

const LAND_VERT = /* glsl */ `
  varying vec3 vPos, vNor;
  void main() {
    vPos = position; vNor = normal;
    gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);
  }
`;
const LAND_FRAG = /* glsl */ `
  ${COMMON}
  varying vec3 vPos, vNor;
  void main() {
    float d = distance(vPos, cameraPosition);
    vec3 c = grassColour(vPos.xz, normalize(vNor));
    float grain = noise(vPos.xz * 3.1) * 0.5 + noise(vPos.xz * 7.3) * 0.5;
    c *= mix(1.0, 0.74 + grain * 0.3, exp(-d * 0.03)) * 0.97;
    gl_FragColor = vec4(haze(c, d), 1.0);
  }
`;

const WIND = /* glsl */ `
  vec2 wind(vec2 p, float phase, float tall) {
    float gust = noise(p * 0.16 - vec2(uTime * 0.42, uTime * 0.12));
    float flutter = sin(uTime * 1.7 + phase) * 0.07;
    return vec2(0.94, 0.34) * (gust * gust * 1.1 + 0.05 + flutter) * tall;
  }
`;

const GRASS_VERT = /* glsl */ `
  ${COMMON}
  ${WIND}
  attribute vec3 iPos, iNor;
  attribute vec4 iRnd; // turn, height, phase, width
  varying vec3 vCol;
  void main() {
    float v = position.y;
    float d = distance(iPos, cameraPosition);
    vec3 right = vec3(viewMatrix[0][0], 0.0, viewMatrix[2][0]);
    float ct = cos(iRnd.x), st = sin(iRnd.x);
    vec2 side = mat2(ct, st, -st, ct) * right.xz;
    float w = iRnd.w * uBroad * (1.0 + d * 0.045) * pow(1.0 - v, 0.75);
    vec2 lean = wind(iPos.xz, iRnd.z, iRnd.y) + vec2(st, ct) * iRnd.y * 0.35;
    vec3 p = iPos;
    p.xz += side * position.x * w + lean * v * v;
    p.y += iRnd.y * v - dot(lean, lean) * v * v * 0.5;

    vec3 c = grassColour(iPos.xz, iNor);
    c *= mix(0.72, 1.16, v) * (0.92 + 0.16 * fract(iRnd.z * 3.7));
    vec3 view = normalize(p - cameraPosition);
    float glow = pow(max(dot(view, uLight), 0.0), 3.0);
    c += uSunCol * glow * v * 0.2 * (1.0 - uNight);
    vCol = haze(c, d);
    gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
  }
`;
const GRASS_FRAG = /* glsl */ `
  varying vec3 vCol;
  void main() { gl_FragColor = vec4(vCol, 1.0); }
`;

const FLOWER_VERT = /* glsl */ `
  ${COMMON}
  ${WIND}
  uniform float uScale;
  attribute vec4 aData; // height, phase, tint, size
  varying vec3 vCol;
  void main() {
    vec3 p = position;
    vec2 lean = wind(p.xz, aData.y, aData.x);
    p.xz += lean; p.y += aData.x - dot(lean, lean) * 0.5;
    vec4 mv = viewMatrix * vec4(p, 1.0);
    vec3 petal = aData.z > 0.35 ? vec3(1.0, 0.86, 0.3) : vec3(1.0, 0.98, 0.93);
    vCol = haze(mix(petal * mix(vec3(1.0), uCloud, 0.6), uCloud * 1.25, uNight * 0.85), -mv.z);
    gl_PointSize = max(aData.w * uScale / -mv.z, 1.5);
    gl_Position = projectionMatrix * mv;
  }
`;
const FLOWER_FRAG = /* glsl */ `
  varying vec3 vCol;
  void main() {
    vec2 p = gl_PointCoord - 0.5;
    float r = length(p);
    if (r > 0.36 + 0.13 * cos(atan(p.y, p.x) * 5.0)) discard;
    gl_FragColor = vec4(mix(vCol * vec3(0.95, 0.72, 0.3), vCol, smoothstep(0.1, 0.15, r)), 1.0);
  }
`;

const FIREFLY_VERT = /* glsl */ `
  uniform float uTime, uNight, uScale;
  attribute float aPhase;
  varying float vA;
  void main() {
    vec3 p = position;
    p += vec3(sin(uTime * 0.31 + aPhase), sin(uTime * 0.47 + aPhase * 2.0) * 0.35, cos(uTime * 0.27 + aPhase * 1.7)) * 0.9;
    vec4 mv = viewMatrix * vec4(p, 1.0);
    vA = smoothstep(0.55, 1.0, uNight) * smoothstep(-0.1, 0.9, sin(uTime * 0.9 + aPhase * 5.0));
    gl_PointSize = 0.24 * uScale / -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;
const FIREFLY_FRAG = /* glsl */ `
  varying float vA;
  void main() {
    float r = length(gl_PointCoord - 0.5) * 2.0;
    float a = pow(max(1.0 - r, 0.0), 2.5) + smoothstep(0.22, 0.1, r);
    gl_FragColor = vec4(vec3(1.0, 0.9, 0.5), a * vA);
  }
`;

/* ---------- Scene ---------- */

export type HillScene = {
  /** Draw one frame. `day` runs from 0 (morning) to 1 (night). */
  render: (day: number, seconds: number, arrive: number, look: { x: number; y: number }) => void;
  resize: (width: number, height: number) => void;
  /** Lighten the scene a step. Returns false once there is nothing left to drop. */
  lighten: () => boolean;
  dispose: () => void;
};

export function createHillScene(canvas: HTMLCanvasElement, small: boolean): HillScene {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 900);
  const rnd = random(26);
  const vec = () => ({ value: new THREE.Vector3() });

  const uniforms = {
    uNoise: { value: noiseTexture() },
    uTime: { value: 0 }, uNight: { value: 0 }, uScale: { value: 1 },
    /** Blade width. Grows as blades are dropped, so the meadow stays full. */
    uBroad: { value: 1 },
    uTop: vec(), uLow: vec(), uSunCol: vec(), uLit: vec(), uDeep: vec(), uCloud: vec(), uShade: vec(),
    uSun: vec(), uLight: vec(),
    uMoon: { value: direction(5, 21, new THREE.Vector3()) },
  };
  const material = (vertexShader: string, fragmentShader: string, extra: THREE.ShaderMaterialParameters = {}) =>
    new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader, ...extra });
  const add = (object: THREE.Mesh | THREE.Points, order: number) => {
    object.frustumCulled = false;
    object.renderOrder = order;
    scene.add(object);
    return object;
  };

  // Drawn nearest first, so hidden sky pixels cost nothing.
  const sky = add(
    new THREE.Mesh(new THREE.SphereGeometry(600, 48, 32), material(SKY_VERT, SKY_FRAG, { side: THREE.BackSide, depthWrite: false })),
    3,
  );

  // Land: a wedge that is fine near the camera and coarse far away.
  const cols = 150, rows = 190;
  const pos: number[] = [], nor: number[] = [], idx: number[] = [];
  const n = new THREE.Vector3();
  for (let r = 0; r <= rows; r++) {
    const z = 16 - 280 * (r / rows) ** 1.7;
    for (let c = 0; c <= cols; c++) {
      const x = ((c / cols) * 2 - 1) * (30 + (16 - z) * 1.25);
      pos.push(x, height(x, z), z);
      nor.push(...normal(x, z, n).toArray());
      if (r < rows && c < cols) {
        const a = r * (cols + 1) + c, b = a + cols + 1;
        idx.push(a, a + 1, b, b, a + 1, b + 1);
      }
    }
  }
  const land = new THREE.BufferGeometry();
  land.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  land.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  land.setIndex(idx);
  add(new THREE.Mesh(land, material(LAND_VERT, LAND_FRAG)), 2);

  // Grass: every blade is one instance of a small tapered strip.
  const spot = (reach: number, bias: number) => {
    const dist = 0.5 + rnd() ** bias * reach;
    return { x: (rnd() * 2 - 1) * (5 + dist * 0.85), z: 9.5 - dist, dist };
  };
  const count = small ? 22000 : 56000;
  const iPos = new Float32Array(count * 3), iNor = new Float32Array(count * 3), iRnd = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    const { x, z, dist } = spot(56, 1.35);
    const fade = Math.min(1, (57 - dist) / 22);
    iPos.set([x, height(x, z) - 0.02, z], i * 3);
    normal(x, z, n).toArray(iNor, i * 3);
    iRnd.set([(rnd() - 0.5) * 1.5, (0.2 + rnd() * 0.3) * fade, rnd() * 6.28, (small ? 0.024 : 0.018) * (0.7 + rnd() * 0.6)], i * 4);
  }
  const grass = new THREE.InstancedBufferGeometry();
  grass.setAttribute("position", new THREE.Float32BufferAttribute(
    [-1, 0, 0, 1, 0, 0, -1, 0.4, 0, 1, 0.4, 0, -1, 0.75, 0, 1, 0.75, 0, 0, 1, 0], 3));
  grass.setIndex([0, 1, 2, 2, 1, 3, 2, 3, 4, 4, 3, 5, 4, 5, 6]);
  grass.setAttribute("iPos", new THREE.InstancedBufferAttribute(iPos, 3));
  grass.setAttribute("iNor", new THREE.InstancedBufferAttribute(iNor, 3));
  grass.setAttribute("iRnd", new THREE.InstancedBufferAttribute(iRnd, 4));
  grass.instanceCount = count;
  add(new THREE.Mesh(grass, material(GRASS_VERT, GRASS_FRAG, { side: THREE.DoubleSide })), 0);

  // Flowers grow in loose drifts.
  const fPos: number[] = [], fData: number[] = [];
  while (fPos.length < (small ? 260 : 700) * 3) {
    const { x, z, dist } = spot(46, 1);
    if (dist < 4 || Math.sin(x * 0.45 + 1) + Math.sin(z * 0.38 + x * 0.12) + rnd() * 1.4 < 1.1) continue;
    fPos.push(x, height(x, z), z);
    fData.push(0.34 + rnd() * 0.2, rnd() * 6.28, rnd(), 0.065 + rnd() * 0.04);
  }
  const flowers = new THREE.BufferGeometry();
  flowers.setAttribute("position", new THREE.Float32BufferAttribute(fPos, 3));
  flowers.setAttribute("aData", new THREE.Float32BufferAttribute(fData, 4));
  add(new THREE.Points(flowers, material(FLOWER_VERT, FLOWER_FRAG)), 1);

  const bugs = new THREE.BufferGeometry();
  const bPos: number[] = [], bPhase: number[] = [];
  for (let i = 0; i < (small ? 26 : 60); i++) {
    const { x, z } = spot(34, 1);
    const zz = z - 12;
    bPos.push(x, height(x, zz) + 0.6 + rnd() * 1.6, zz);
    bPhase.push(rnd() * 50);
  }
  bugs.setAttribute("position", new THREE.Float32BufferAttribute(bPos, 3));
  bugs.setAttribute("aPhase", new THREE.Float32BufferAttribute(bPhase, 1));
  const fireflies = add(
    new THREE.Points(bugs, material(FIREFLY_VERT, FIREFLY_FRAG, { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })),
    4,
  );

  let ratio = Math.min(window.devicePixelRatio || 1, 1.5);
  let steps = 0;
  let size = { w: 1, h: 1 };
  const moonlight = direction(-30, 40, new THREE.Vector3());
  const target = new THREE.Vector3();

  const resize = (w: number, h: number) => {
    size = { w, h };
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w < h ? 50 : 40;
    camera.updateProjectionMatrix();
    uniforms.uScale.value = (h * ratio) / (2 * Math.tan((camera.fov * Math.PI) / 360));
  };

  return {
    resize,
    render(day, seconds, arrive, look) {
      const c = daylight(day);
      uniforms.uTime.value = seconds;
      uniforms.uNight.value = c.night;
      uniforms.uTop.value.fromArray(c.top);
      uniforms.uLow.value.fromArray(c.low);
      uniforms.uSunCol.value.fromArray(c.sun);
      uniforms.uLit.value.fromArray(c.lit);
      uniforms.uDeep.value.fromArray(c.deep);
      uniforms.uCloud.value.fromArray(c.cloud);
      uniforms.uShade.value.fromArray(c.shade);
      direction(c.azimuth, c.elevation, uniforms.uSun.value);
      uniforms.uLight.value.copy(uniforms.uSun.value).lerp(moonlight, c.night).normalize();
      fireflies.visible = c.night > 0.5;

      // Walk slowly up the meadow, turning towards the setting sun and then the moon.
      const x = day * 4, z = 8 - day * 11;
      camera.position.set(x, height(x, z) + 0.45 + arrive * 1.15, z);
      const yaw = Math.sin(Math.min(day / 0.75, 1) * Math.PI * 0.5) * 9 - Math.max(0, day - 0.75) * 48;
      direction(yaw + look.x * 0.9, 7.5 + (1 - arrive) * 4 - look.y * 0.5, target);
      camera.lookAt(target.add(camera.position));
      sky.position.copy(camera.position);
      renderer.render(scene, camera);
    },
    lighten() {
      if (steps >= 4) return false;
      steps++;
      if (steps % 2) ratio = Math.max(0.75, ratio * 0.75);
      else {
        grass.instanceCount = Math.floor(grass.instanceCount * 0.6);
        uniforms.uBroad.value *= 1.4;
      }
      resize(size.w, size.h);
      return true;
    },
    dispose() {
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh || o instanceof THREE.Points) {
          o.geometry.dispose();
          (o.material as THREE.Material).dispose();
        }
      });
      uniforms.uNoise.value.dispose();
      renderer.dispose();
    },
  };
}

/** Unit vector for an azimuth and elevation in degrees. Straight ahead is -z. */
function direction(azimuth: number, elevation: number, out: THREE.Vector3) {
  const a = (azimuth * Math.PI) / 180, e = (elevation * Math.PI) / 180;
  return out.set(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e));
}
