"use client"

import { Scene, type SceneBackgroundProps } from "@/components/ily2a/scene"

// An endless gallery of tall glass panes on a wet floor, gliding past on both
// sides of the words. Each pane opens on another sky.

const GALLERY = `
const float GAP = 2.7;   // between one pair of panes and the next
const float SPEED = 0.42;
const float EYE = 0.62;

// The sky behind a pane. d: where you look, u: across the pane and up it
vec3 world(vec2 id, vec2 d, vec2 u) {
  float kind = floor(hash(id) * 5.0);
  float seed = hash(id + 4.0) * 40.0;
  float rise = u.y;
  vec3 c;
  if (kind < 1.0) {
    // A night full of stars, with a milky way
    c = mix(uDeep * 0.8, uInk * 0.5, rise);
    float way = fbm(d * 3.5 + seed) * exp(-pow((d.x * 1.1 + d.y - 2.2 + 0.2 * sin(seed)) * 2.6, 2.0));
    c += mix(uViolet, uBrand, 0.5) * way * 0.75;
    c += starField(d * 60.0 + seed, 0.55, 0.16) * 1.3;
  } else if (kind < 2.0) {
    // Dusk, with lit clouds
    c = mix(uLight, uBrand, smoothstep(0.12, 0.34, rise));
    c = mix(c, uViolet, smoothstep(0.28, 0.66, rise));
    c = mix(c, uDeep, smoothstep(0.6, 1.05, rise));
    float cloud = smoothstep(0.50, 0.78, fbm(vec2(d.x * 3.0 + uTime * 0.05, d.y * 7.0) + seed));
    c = mix(c, mix(uLight, uBrand, 0.3), cloud * 0.75);
  } else if (kind < 3.0) {
    // A moon over black water
    c = mix(uShade * 0.7, uInk * 0.45, smoothstep(0.15, 0.8, rise));
    float m = length((u - vec2(0.5, 0.62)) * vec2(1.0, 2.6));
    c += uLight * (smoothstep(0.15, 0.135, m) + 0.28 * exp(-m * 5.0));
    float glint = exp(-pow((u.x - 0.5) * 6.0, 2.0)) * step(0.5, noise(vec2(u.x * 14.0, rise * 130.0 - uTime * 1.5)));
    c = mix(c, uInk * 0.5 + uLight * glint * 0.7, step(rise, 0.22));
  } else if (kind < 4.0) {
    // High cloud in daylight
    c = mix(uBrand, uViolet, smoothstep(0.1, 1.0, rise));
    float cloud = smoothstep(0.42, 0.75, fbm(d * vec2(7.0, 12.0) + seed + vec2(uTime * 0.06, 0.0)));
    c = mix(c, uLight, cloud * 0.8);
  } else {
    // Split light, hung like a curtain
    float f = fbm(vec2(d.x * 2.4 + seed, d.y * 0.9 + uTime * 0.08));
    float fold = 0.5 + 0.5 * sin(d.x * 26.0 + f * 16.0 + uTime * 0.5);
    c = prism(d.x * 0.8 + d.y * 0.5 + f * 1.2 + fold * 0.10 - uTime * 0.07, 0.08);
    c *= (0.22 + 0.95 * fold * fold) * (0.35 + 0.85 * smoothstep(0.2, 0.75, f));
  }
  // Most worlds have hills
  float hill = 0.10 + 0.09 * fbm(vec2(d.x * 2.6 + seed, 3.0));
  if (kind != 2.0 && kind < 4.0) c = mix(c, uInk * 0.45, smoothstep(0.006, -0.006, rise - hill));
  return c;
}

// The first pane a ray meets: its colour, and in w how much of it there is
vec4 panes(vec2 ray, float tall, float px) {
  float go = uTime * SPEED + 40.0;
  float passed = floor(go / GAP);
  float side = ray.x < 0.0 ? -1.0 : 1.0;
  float dx = abs(ray.x);
  // Found first, painted after: Windows unrolls this loop, and whatever is in it
  bool found = false;
  float s = 0.0;
  float y = 0.0;
  float depth = 0.0;
  vec2 id = vec2(0.0);
  for (int i = 0; i < 8; i++) {
    float z = float(i) * GAP - fract(go / GAP) * GAP + 0.4;
    vec2 far = vec2(1.55, z + 1.15);
    vec2 span = vec2(1.02, -1.15);
    s = (dx * far.y - far.x) / (span.x - dx * span.y);
    if (s < 0.0 || s > 1.0) continue;
    depth = far.y + s * span.y;
    if (depth < 0.15) continue;
    y = EYE + ray.y * depth;
    if (y < 0.0 || y > tall) continue;
    id = vec2(float(i) + passed, side * 3.0 + 7.0);
    found = true;
    break;
  }
  if (!found) return vec4(0.0);
  vec3 c = world(id, vec2(side * dx * 1.3, ray.y * 1.1) + 1.0, vec2(s, y / tall));
  // Up close a pane fills the side of the screen: hold its light back
  c = c / (1.0 + c * 0.45) * mix(0.70, 1.0, smoothstep(1.2, 3.6, depth));
  float thin = px * depth * 1.1;
  float edge = min(min(s, 1.0 - s) * 1.5, min(y, tall - y));
  vec3 rim = mix(uLight, side > 0.0 ? uBrand : uCool, 0.35);
  c += rim * (smoothstep(thin * 1.6, thin * 0.4, edge) * 1.1 + 0.30 * exp(-edge * 16.0));
  return vec4(c, smoothstep(GAP * 7.2, GAP * 3.0, depth) * smoothstep(0.15, 0.9, depth));
}

void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * uResolution) / uResolution.y;
  float grain = hash(gl_FragCoord.xy + fract(uTime) * 61.0);
  float horizon = uPlace.w;
  float focal = uPlace.z;
  float tall = 3.7 * uOpen * (2.0 - uOpen) + 0.01;
  float px = uPixel / uResolution.y / focal;
  vec2 ray = (p - vec2(uPlace.x, horizon)) / focal;
  ray.x += uPointer.x * 0.04;

  // Sky, its moon, and an arc of split light
  float up = max(p.y - horizon, 0.0);
  vec3 col = mix(uInk * 0.6, mix(uDeep, uViolet, 0.25), exp(-up * 2.6));
  col += mix(uShade, uViolet, 0.5) * 0.40 * exp(-up * 8.0);

  // Under the horizon: wet stone, the panes standing in it upside down
  bool stony = p.y <= horizon;
  float depth = EYE / max(-ray.y, 0.004);
  vec2 at = vec2(ray.x * depth, depth + uTime * SPEED);
  float wet = stony ? fbm(at * vec2(2.2, 1.3)) : 0.0;
  vec2 look = ray;
  if (stony) {
    float ripple = (noise(vec2(at.x * 5.0, at.y * 9.0)) - 0.5) * 0.10 + (wet - 0.5) * 0.08;
    look = vec2(ray.x * (1.0 + ripple * 0.5) + ripple * 0.3, -ray.y * (1.0 + ripple));
  }
  // Once for both, as the function is copied wherever it's called
  vec4 seen = panes(look, tall, stony ? px * 4.0 : px);

  if (!stony) {
    vec2 high = p + uPointer * 0.006;
    col += stars(high, 34.0, 0.3) + stars(high + 4.7, 13.0, 0.14) * 1.4;
    vec2 m = p - uPlace.xy;
    float r = length(m);
    float moon = smoothstep(0.036, 0.0345, r);
    if (r < 0.04) col = mix(col, mix(uBrand, uLight, 0.35 + 0.9 * fbm(m * 60.0 + 3.0)), moon);
    col += uBrand * 0.40 * exp(-max(r - 0.034, 0.0) * 22.0) * (1.0 - moon);
    float bow = length(p - vec2(uPlace.x - 0.16, horizon - 0.12)) - 0.50;
    float band = exp(-pow(bow / 0.030, 2.0)) * smoothstep(horizon, horizon + 0.12, p.y) * smoothstep(-0.25, 0.3, p.x - uPlace.x);
    col += prism(bow * 9.0 + 0.3, 0.16) * band * 0.40 * uOpen;

    col = mix(col, seen.rgb, seen.a);
  } else {
    vec3 shine = seen.rgb * seen.a * 0.50 * exp(ray.y * 0.55) * (0.55 + 0.7 * wet);
    col = uInk * 0.55 + uDeep * 0.30 * exp(-(horizon - p.y) * 5.0) + shine;
    col += mix(uShade, uViolet, 0.5) * 0.30 * exp(ray.y * 9.0);

    // The way through: slabs of night sky
    float path = abs(at.x);
    float slab = fract(at.y * 0.8);
    float row = floor(at.y * 0.8);
    float w = px * depth;
    float within = smoothstep(0.80 + w, 0.80 - w, path);
    float stone = within * smoothstep(0.0, 0.03 + w, slab) * smoothstep(1.0, 0.88 - w, slab);
    float speck = hash(floor(at * 42.0));
    float blink = 0.5 + 0.5 * sin(uTime * 2.0 + speck * 300.0);
    vec3 night = uInk * 0.32 + mix(uBrand, uLight, speck) * step(0.965, speck) * blink * 0.9 * exp(-depth * 0.10);
    night += prism(at.x * 0.5 + row * 0.21 + 0.3, 0.08) * 0.16 * smoothstep(0.5, 0.8, noise(vec2(at.x * 1.3 + row, row * 3.1)));
    col = mix(col, night + shine * 0.5, stone * 0.94);
    col += uLight * smoothstep(0.05 + w * 1.5, 0.0, slab - 0.02) * within * 0.34 * exp(-depth * 0.16);
  }
  col += uLight * exp(-abs(p.y - horizon) * 230.0) * 0.30 * exp(-abs(p.x - uPlace.x) * 2.2) * uOpen;

  col *= 1.0 - 0.74 * behindText(p);
  finish(col, p, grain, 0.14);
}
`

export function GalleryBackground(props: SceneBackgroundProps) {
  return (
    <Scene
      fragment={GALLERY}
      maxPixels={1_700_000}
      place={({ half, beside, under }) =>
        beside ? [0, 0.36, Math.min(0.95, half * 1.1), -0.27] : [0, 0.42, half * 0.95, -0.5 + under * 0.42]}
      {...props}
    />
  )
}
