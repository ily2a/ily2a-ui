// What every scene shares: the uniforms, the noise, the split light, stars, the
// little figure, and the film finish. A scene is drawn in units of its height,
// from its centre, and in seven colours: --scene-1 (uInk) to --scene-7 (uLight).

export const SCENE_VERTEX = `#version 300 es
void main() {
  // One triangle, bigger than the canvas
  gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4.0 - 1.0, 0.0, 1.0);
}
`

export const SCENE_HEAD = `#version 300 es
precision highp float;
precision highp int;

uniform vec2  uResolution; // drawing buffer, px
uniform float uPixel;      // drawing buffer px per CSS px
uniform float uTime;
uniform float uOpen;       // 0 to 1 over the first seconds
uniform vec2  uPointer;    // scene units, eased
uniform float uAwake;      // 0 until the pointer first moves, then 1
uniform vec4  uText;       // the hero's text box: left, bottom, right, top
uniform vec4  uPlace;      // x, y, size, horizon
uniform vec3  uInk;
uniform vec3  uDeep;
uniform vec3  uShade;
uniform vec3  uViolet;
uniform vec3  uBrand;
uniform vec3  uCool;
uniform vec3  uLight;
out vec4 outColor;

#define TAU 6.2831853

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  // hash() at the four corners at once: the same numbers, and much less to compile
  vec4 x = fract((i.x + vec4(0.0, 1.0, 0.0, 1.0)) * 0.1031);
  vec4 y = fract((i.y + vec4(0.0, 0.0, 1.0, 1.0)) * 0.1031);
  vec4 d = x * (y + 33.33) + y * (x + 33.33) + x * (x + 33.33);
  vec4 h = fract((x + y + 2.0 * d) * (x + d));
  h.xy = mix(h.xz, h.yw, f.x);
  return mix(h.x, h.y, f.y);
}
float fbm(vec2 p) {
  return (noise(p) * 0.5 + noise(p * 2.03 + 17.1) * 0.25 + noise(p * 4.12 + 41.7) * 0.125) / 0.875;
}
float box(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
mat2 turn(float a) {
  float c = cos(a);
  float s = sin(a);
  return mat2(c, s, -s, c);
}

// The colours as a loop: violet, brand, light, cool, dark, and round.
vec3 ramp(float t) {
  t = fract(t) * 5.0;
  vec3 c = mix(uViolet, uBrand, smoothstep(0.0, 1.0, t));
  c = mix(c, uLight, smoothstep(1.0, 2.0, t));
  c = mix(c, mix(uCool, uBrand, 0.35), smoothstep(2.0, 3.0, t));
  c = mix(c, mix(uDeep, uViolet, 0.3), smoothstep(3.0, 4.0, t));
  return mix(c, uViolet, smoothstep(4.0, 5.0, t));
}
// Glass bends each channel by its own amount: where the ramp turns, it splits.
vec3 prism(float t, float split) {
  vec3 c = ramp(t);
  return mix(c, vec3(ramp(t + split).r, c.g, ramp(t - split).b), 0.6);
}

// px: how much of a cell one CSS pixel covers
vec3 starField(vec2 g, float density, float px) {
  vec2 id = floor(g);
  float h = hash(id);
  if (h > density) return vec3(0.0);
  vec2 at = vec2(hash(id + 7.3), hash(id + 3.1)) * 0.7 + 0.15;
  vec2 d = fract(g) - at;
  float size = hash(id + 11.7);
  float core = smoothstep(px * (0.7 + size * 0.8), 0.0, length(d));
  float twinkle = 0.65 + 0.35 * sin(uTime * (0.6 + size * 1.5) + h * 900.0);
  return mix(uCool, uLight, size) * core * twinkle * (0.25 + 0.75 * size * size);
}
vec3 stars(vec2 p, float cells, float density) {
  return starField(p * cells, density, cells / uResolution.y * uPixel);
}

// Someone in a long coat with their back to you, feet at 0, one unit tall
float person(vec2 q) {
  float x = abs(q.x);
  float y = q.y;
  float wide = mix(0.048, 0.066, smoothstep(0.02, 0.40, y));
  wide = mix(wide, mix(0.108, 0.082, smoothstep(0.36, 0.62, y)), smoothstep(0.350, 0.362, y));
  wide = mix(wide, 0.118, smoothstep(0.58, 0.76, y));
  wide *= sqrt(clamp((0.862 - y) / 0.085, 0.0, 1.0));
  float d = max(max(x - wide, -y), y - 0.862);
  d = max(d, 0.010 - x - step(0.36, y));
  d = min(d, box(q - vec2(0.0, 0.86), vec2(0.027, 0.05), 0.02));
  return min(d, (length((q - vec2(0.0, 0.932)) * vec2(1.16, 1.0)) - 0.066) * 0.9);
}

// Where the hero's words are, so a scene can hold back behind them
float behindText(vec2 p) {
  vec2 mid = (uText.xy + uText.zw) * 0.5;
  vec2 reach = (uText.zw - uText.xy) * 0.5;
  return smoothstep(0.26, -0.05, box(p - mid, reach * vec2(0.92, 0.8), 0.12));
}

void finish(vec3 col, vec2 p, float grain, float melt) {
  col *= 1.0 - 0.30 * smoothstep(0.55, 1.25, length(p * vec2(0.85, 1.1)));
  col += (grain - 0.5) * 0.040;
  // The scene ends in the page's own colour
  col = mix(uInk, col, smoothstep(0.0, melt, p.y + 0.5));
  outColor = vec4(col, 1.0);
}
`
