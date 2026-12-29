import layout from "./layout.json";

/**
 * Draws the room. Every light was rendered on its own as an image; the shader adds them
 * together, so each can brighten, dim or flicker by itself. Moving close to an object
 * fades in a second image, rendered from the same camera at higher detail.
 */

export type Spot = "news" | "ball" | "charts" | "medals" | "crt";
export type Box = [left: number, top: number, right: number, bottom: number];
type Light = Exclude<Spot, "crt"> | "lamp" | "crt";

export const LIGHTS: Light[] = ["lamp", "crt", "news", "ball", "charts", "medals"];
/** How strongly each light's image is added. The close-ups were rendered with the same numbers. */
const GAIN: Record<Light, number> = { lamp: 3.4, crt: 3.2, news: 3.2, ball: 3.2, charts: 2.4, medals: 2.6 };

/** All positions are fractions of the full picture, measured from its top left corner. */
export const boxes = layout.boxes as Record<Spot, Box>;
export const screen = layout.screen as Box;
const near = layout.near as Record<Spot, Box>;
export const lampY = layout.lampY;
export const ASPECT = 16 / 9;

const VERTEX = `#version 300 es
void main() { gl_Position = vec4(vec2((gl_VertexID << 1) & 2, gl_VertexID & 2) * 2.0 - 1.0, 0.0, 1.0); }`;

const FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D uLight[6], uNear, uScreen;
uniform float uPower[6], uTime, uFade, uNearMix;
uniform vec3 uCamera;            // centre x, centre y, zoom
uniform vec2 uSize, uSpan;       // canvas pixels; share of the picture visible at zoom 1
uniform vec4 uScreenBox, uNearBox;
out vec4 colour;

float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
// The images store light as x / (1 + x) so bright spots keep their range.
vec3 light(vec3 c) { c = pow(min(c, 0.985), vec3(2.2)); return c / (1.0 - c); }

void main() {
  vec2 p = gl_FragCoord.xy / uSize;
  p.y = 1.0 - p.y;
  vec2 u = uCamera.xy + (p - 0.5) * uSpan / uCamera.z;
  vec2 v = clamp(u, 0.001, 0.999);
  vec3 c = light(texture(uLight[0], v).rgb) * uPower[0] + light(texture(uLight[1], v).rgb) * uPower[1]
         + light(texture(uLight[2], v).rgb) * uPower[2] + light(texture(uLight[3], v).rgb) * uPower[3]
         + light(texture(uLight[4], v).rgb) * uPower[4] + light(texture(uLight[5], v).rgb) * uPower[5];

  if (uNearMix > 0.0) {
    vec2 n = (u - uNearBox.xy) / (uNearBox.zw - uNearBox.xy);
    vec2 edge = smoothstep(vec2(0.0), vec2(0.03), n) * smoothstep(vec2(1.0), vec2(0.97), n);
    c = mix(c, light(texture(uNear, clamp(n, 0.0, 1.0)).rgb), edge.x * edge.y * uNearMix);
  }

  // What the computer is showing, on slightly curved glass.
  vec2 q = (u - uScreenBox.xy) / (uScreenBox.zw - uScreenBox.xy) - 0.5;
  q = 0.5 + q * (1.0 + dot(q, q) * 0.16);
  if (q.x > 0.0 && q.x < 1.0 && q.y > 0.0 && q.y < 1.0) {
    vec2 e = smoothstep(vec2(0.0), vec2(0.05), q) * smoothstep(vec2(1.0), vec2(0.95), q);
    vec3 s = texture(uScreen, q).rgb;
    c *= mix(1.0, 0.3, e.x * e.y);
    c += (s * s * vec3(0.75, 1.25, 1.5) * 1.7 + vec3(0.01, 0.03, 0.04)) * e.x * e.y * uPower[1] / 3.2 * (0.93 + 0.07 * sin(q.y * 330.0));
  }

  // Dust in the lamplight.
  float dust = 0.0;
  for (int i = 0; i < 3; i++) {
    float k = float(i);
    vec2 g = u * vec2(46.0, 26.0) * (1.0 + k * 0.6) + vec2(uTime * 0.05 * (k + 1.0), -uTime * 0.035 * (1.0 + k));
    float r = hash(floor(g) + k * 7.0);
    vec2 f = fract(g) - 0.5 - 0.35 * vec2(sin(uTime * 0.3 + r * 40.0), cos(uTime * 0.23 + r * 70.0));
    dust += smoothstep(0.07 * r, 0.0, length(f)) * step(0.72, r);
  }
  float beam = smoothstep(0.0, 0.1, u.y - 0.2) * smoothstep(0.72, 0.35, u.y) * smoothstep(0.06 + (u.y - 0.18) * 0.55, 0.0, abs(u.x - 0.5));
  c += vec3(1.0, 0.72, 0.42) * beam * uPower[0] / 3.4 * (0.05 + dust * 0.3);

  c *= 1.0 - smoothstep(0.99, 1.04, u.y); // past the edge of the floor
  c *= mix(0.35, 1.0, smoothstep(1.25, 0.25, length((p - 0.5) * vec2(1.05, 1.2)))) * uFade;
  c = c * (2.51 * c + 0.03) / (c * (2.43 * c + 0.59) + 0.14);
  c = pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2));
  c += (hash(gl_FragCoord.xy + fract(uTime) * 91.0) - 0.5) * 0.035 * (1.0 - 0.5 * c);
  colour = vec4(c, 1.0);
}`;

export type Frame = {
  camera: [x: number, y: number, zoom: number];
  span: [number, number];
  power: number[];
  time: number;
  fade: number;
  near: number;
};

const load = async (name: string) => {
  const image = new Image();
  image.src = `/room/${name}.webp`;
  await image.decode();
  return image;
};

export async function createRoom(canvas: HTMLCanvasElement, screenCanvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", { antialias: false });
  if (!gl) throw new Error("WebGL 2 is not available");
  const images = await Promise.all(LIGHTS.map(load));

  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? "Shader failed");
  gl.useProgram(program);

  const uniform = Object.fromEntries(
    ["uLight[0]", "uNear", "uScreen", "uPower[0]", "uTime", "uFade", "uNearMix", "uCamera", "uSize", "uSpan", "uScreenBox", "uNearBox"]
      .map((name) => [name, gl.getUniformLocation(program, name)]),
  );
  const upload = (unit: number, texture: WebGLTexture, source: TexImageSource) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  };
  const NEAR = 6, SCREEN = 7;
  images.forEach((image, i) => upload(i, gl.createTexture(), image));
  const screenTexture = gl.createTexture();
  upload(SCREEN, screenTexture, screenCanvas);
  gl.uniform1iv(uniform["uLight[0]"], LIGHTS.map((_, i) => i));
  gl.uniform1i(uniform.uNear, NEAR);
  gl.uniform1i(uniform.uScreen, SCREEN);
  gl.uniform4f(uniform.uScreenBox, ...screen);

  const closeUps = new Map<Spot, WebGLTexture>();
  const loading = new Set<Spot>();

  return {
    /** Fetch an object's close-up ahead of time. */
    prepare(spot: Spot) {
      if (loading.has(spot)) return;
      loading.add(spot);
      load(`near-${spot}`).then((image) => {
        const texture = gl.createTexture();
        upload(NEAR, texture, image);
        closeUps.set(spot, texture);
      }).catch(() => loading.delete(spot));
    },
    ready: (spot: Spot) => closeUps.has(spot),
    show(spot: Spot) {
      gl.activeTexture(gl.TEXTURE0 + NEAR);
      gl.bindTexture(gl.TEXTURE_2D, closeUps.get(spot) ?? null);
      gl.uniform4f(uniform.uNearBox, ...near[spot]);
    },
    updateScreen: () => upload(SCREEN, screenTexture, screenCanvas),
    draw(frame: Frame) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform1fv(uniform["uPower[0]"], LIGHTS.map((name, i) => frame.power[i] * GAIN[name]));
      gl.uniform3f(uniform.uCamera, ...frame.camera);
      gl.uniform2f(uniform.uSize, canvas.width, canvas.height);
      gl.uniform2f(uniform.uSpan, ...frame.span);
      gl.uniform1f(uniform.uTime, frame.time % 600);
      gl.uniform1f(uniform.uFade, frame.fade);
      gl.uniform1f(uniform.uNearMix, frame.near);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}

export type Room = Awaited<ReturnType<typeof createRoom>>;
