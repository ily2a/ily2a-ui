"use client"

import { Scene, type SceneBackgroundProps } from "@/components/ily2a/scene"

// A river of data crosses the night sky in perfect lines, folds straight down,
// and breaks into liquid where it meets the ground. Its lines part round the
// pointer.

const FOLD = `
const float FAR = 6.0;    // where it falls
const float TOP = 2.55;   // how high it runs, over the eye
const float LOW = 0.50;   // the ground, under the eye
const float BEND = 0.85;  // the fold's radius, above
const float FOOT = 0.40;  // and below
const float WIDE = 0.92;  // half its width

// Where a ray meets it. x: across (edges at -1 and 1), y: along, z: depth,
// w: 0 in the sky, 1 in the fall, 2 on the ground
vec4 meet(vec2 ray) {
  float up = step(0.0, ray.y);
  float h = mix(LOW, TOP, up);
  float bend = mix(FOOT, BEND, up);
  float y = abs(ray.y);
  float z = h / max(y, 0.0001);
  float along;
  float part = 1.0;
  if (z < FAR - bend) {
    along = (FAR - bend - z) + bend * 1.5708;
    part = up > 0.5 ? 0.0 : 2.0;
  } else if (y * FAR < h - bend) {
    z = FAR;
    along = -(h - bend - y * FAR);
  } else {
    // Round the corner: the far side of a quarter circle
    vec2 c = vec2(FAR - bend, h - bend);
    float qa = 1.0 + y * y;
    float qb = c.x + y * c.y;
    float qc = dot(c, c) - bend * bend;
    z = (qb + sqrt(max(qb * qb - qa * qc, 0.0))) / qa;
    along = bend * atan(y * z - c.y, max(z - c.x, 0.0001));
  }
  float out1 = max(FAR - z, 0.0);
  float mid;
  float span = WIDE;
  if (up > 0.5) {
    mid = -1.28 * pow(out1, 1.45);
  } else {
    // On the ground it wanders, and spreads
    mid = -0.085 * pow(out1, 2.0) + 0.34 * sin(out1 * 1.5 + 0.4 * sin(uTime * 0.17)) * smoothstep(0.0, 1.2, out1);
    span *= 1.0 + 0.10 * out1;
  }
  // One measure for the whole length: grows from the sky down to the ground
  along = up > 0.5 ? -along : (TOP - BEND) + (LOW - FOOT) + along;
  return vec4((ray.x * z - mid) / span, along, z, part);
}

// The light itself
vec3 stream(vec4 m, float px, float calm) {
  float u = m.x;
  float s = m.y;
  float wet = smoothstep(2.2, 4.6, s);
  // Straight as a ruler above; below, it runs like water
  vec2 liquid = vec2(noise(vec2(s * 1.4 - uTime * 0.55, u * 1.6)), noise(vec2(s * 3.1 - uTime * 0.9, u * 3.0 + 9.0))) - 0.5;
  u += wet * (liquid.x * 0.95 + liquid.y * 0.34);
  float edge = abs(u);
  // Frayed sides, finer in the sky
  float fray = (noise(vec2(u * 3.0 + s * 0.9, s * 13.0 - uTime * 0.7)) - 0.5) * 0.20 * (1.0 - wet);
  float body = smoothstep(1.02, 0.70, edge + fray);

  // Bundles of lines, thick to hair-thin
  float far = px * m.z / WIDE;
  float l1 = noise(vec2(u * 5.0, 1.0 + uTime * 0.06));
  float l2 = noise(vec2(u * 19.0, 4.0 - uTime * 0.05));
  float l3 = noise(vec2(u * 74.0, 8.0));
  float fine = mix(l3, 0.5, smoothstep(0.004, 0.016, far));
  float lines = (0.20 + 1.15 * l1 * l1) * (0.35 + 1.0 * l2) * (0.45 + 0.95 * fine);

  // Packets racing down each line
  float lane = floor(u * 34.0);
  float g = fract(u * 34.0) - 0.5;
  float h = hash(vec2(lane, 3.0));
  float run = s * (0.55 + 0.5 * h) - uTime * (0.9 + 1.6 * h);
  float slot = floor(run);
  float f = fract(run);
  float long1 = 0.10 + 0.45 * hash(vec2(slot, lane));
  float packet = step(0.52, hash(vec2(lane, slot + 11.0))) * smoothstep(0.0, 0.03, f) * smoothstep(long1, long1 - 0.06, f) * smoothstep(0.46, 0.24, abs(g));
  packet *= 1.0 - 0.75 * wet;

  // It builds, and drops: a slow swell travelling the whole way down
  float swell = 0.72 + 0.60 * pow(0.5 + 0.5 * sin(s * 0.75 - uTime * 0.95), 3.0);
  vec3 tint = prism(0.10 + u * 0.46 + l1 * 0.30 + wet * liquid.x * 0.9 - uTime * 0.025, 0.055);
  tint = mix(tint, mix(uViolet, uBrand, l1), 0.22);
  tint = mix(tint, tint * tint * 1.4, 0.30);
  vec3 c = tint * lines * 1.75;
  c = mix(c, uLight * 1.15, smoothstep(0.62, 1.10, lines) * 0.62);
  c += mix(uBrand, uLight, 0.7) * packet * 0.85;
  // On the ground a perfect grid still shows through the water
  vec2 grid = abs(fract(vec2(m.x * 9.0, s * 4.5 - uTime * 0.25)) - 0.5);
  vec2 thin = vec2(0.030) + far * vec2(9.0, 22.0);
  float net = max(smoothstep(0.5 - thin.x, 0.5, grid.x), smoothstep(0.5 - thin.y, 0.5, grid.y));
  c += uCool * net * smoothstep(3.0, 3.8, s) * 0.36 * smoothstep(0.05, 0.02, far);
  c *= body * swell;
  // Light spilling off its sides
  float spill = exp(-max(edge - 0.78, 0.0) * 3.4) * (1.0 - body);
  c += mix(uViolet, tint, 0.35) * spill * 0.30 * swell * calm;
  return c;
}

void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * uResolution) / uResolution.y;
  float grain = hash(gl_FragCoord.xy + fract(uTime) * 61.0);
  float px = uPixel / uResolution.y / uPlace.z;

  // The pointer pushes the lines apart
  vec2 push = p - uPointer;
  float near = exp(-dot(push, push) * 70.0) * uAwake;
  vec2 ray = (p - uPlace.xy - push * near * 0.55) / uPlace.z;
  ray += uPointer * 0.012 * uAwake;

  // Night, with the last of the dusk along the ground
  float up = max(ray.y, 0.0);
  vec3 col = mix(uInk * 0.35, mix(uDeep, uViolet, 0.30), exp(-up * 5.2) * 0.85);
  col += mix(uViolet, uBrand, 0.30) * 0.42 * exp(-up * 15.0) * (0.55 + 0.45 * exp(-ray.x * ray.x * 2.5));
  bool ground = ray.y < 0.0;

  if (!ground) {
    col += stars(p, 36.0, 0.34) + stars(p + 4.7, 13.0, 0.15) * 1.5;
    // One star that stays, however bright the rest gets
    vec2 o = ray - vec2(0.125, 0.60);
    float r = length(o);
    float flare = exp(-abs(o.x) * 210.0) * exp(-abs(o.y) * 17.0) + exp(-abs(o.y) * 210.0) * exp(-abs(o.x) * 24.0);
    col += uLight * (smoothstep(0.0085, 0.004, r) * 1.3 + 0.0022 / (r * r * 26.0 + 0.004) * 0.35 + flare * 0.55);
    col += uBrand * exp(-r * 13.0) * 0.16;
    // Far hills
    float ridge = 0.016 + 0.052 * fbm(vec2(ray.x * 2.1 + 5.0, 2.0)) * smoothstep(0.06, 0.55, abs(ray.x)) + 0.006 * noise(vec2(ray.x * 34.0, 1.0));
    float hill = smoothstep(px, -px, ray.y - ridge);
    vec3 rock = uInk * 0.35 + mix(uViolet, uBrand, 0.4) * 0.30 * smoothstep(0.012, 0.0, abs(ray.y - ridge)) * exp(-abs(ray.x) * 1.9);
    col = mix(col, rock, hill);
  } else {
    // Black sand, every grain a spark where the light reaches it
    float z = LOW / max(-ray.y, 0.001);
    vec2 at = vec2(ray.x * z, z);
    float dune = fbm(at * vec2(0.9, 1.5) + 3.0);
    vec4 m = meet(ray);
    float reach = exp(-max(abs(m.x) - 0.8, 0.0) * 1.15);
    col = uInk * (0.30 + 0.35 * dune) + mix(uDeep, uViolet, 0.45) * 0.34 * reach * dune * 1.6;
    vec2 cell = floor(gl_FragCoord.xy / (uPixel * 1.25));
    float speck = hash(cell);
    float blink = 0.5 + 0.5 * sin(uTime * (1.0 + speck * 3.0) + hash(cell + 5.0) * 40.0);
    float spark = smoothstep(0.90, 1.0, speck) * (0.25 + 0.75 * blink) * smoothstep(0.30, 0.70, dune);
    col += prism(hash(cell + 9.0) * 0.6, 0.10) * spark * (0.10 + 1.25 * reach) * uOpen;
    // The sky's river, dim in the wet sand
    float ripple = (noise(vec2(at.x * 5.0, at.y * 11.0 + uTime * 0.3)) - 0.5) * 0.05;
    vec4 above = meet(vec2(ray.x + ripple, -ray.y * 1.35 + abs(ripple)));
    col += stream(above, px, 0.4) * 0.11 * (0.5 + dune) * uOpen;
  }

  // It draws itself in, from the sky to your feet
  vec4 m = meet(ray);
  float drawn = smoothstep(0.0, 1.4, uOpen * 11.0 - 4.2 - m.y);
  col += stream(m, px, 1.0) * drawn;
  // Where it lands, and the air it lights
  vec2 foot = ray - vec2(0.0, -LOW / FAR);
  float landed = smoothstep(0.55, 1.0, uOpen);
  col += mix(uBrand, uLight, 0.6) * exp(-abs(foot.y) * 60.0) * exp(-abs(foot.x) * 8.5) * 0.55 * landed;
  col += mix(uViolet, uBrand, 0.35) * exp(-length(foot * vec2(1.0, 1.5)) * 5.0) * 0.42 * landed;
  // Spray
  vec2 mist = vec2(ray.x * 26.0, (ray.y - uTime * 0.05) * 26.0);
  float drop = smoothstep(0.16, 0.0, length(fract(mist) - 0.5 - (vec2(hash(floor(mist)), hash(floor(mist) + 3.0)) - 0.5) * 0.6)) * step(0.72, hash(floor(mist) + 7.0));
  col += uLight * drop * exp(-length(foot * vec2(1.3, 2.4) - vec2(0.0, 0.08)) * 8.0) * 0.9 * landed;

  col *= 1.0 - 0.72 * behindText(p);
  // Film: the highlights roll off instead of clipping
  col = col / (1.0 + max(max(col.r, max(col.g, col.b)) - 0.75, 0.0) * 0.55);
  finish(col, p, grain, 0.13);
}
`

export function FoldBackground(props: SceneBackgroundProps) {
  return (
    <Scene
      fragment={FOLD}
      maxPixels={1_500_000}
      place={({ right, room, beside, under }) =>
        beside
          ? [right + Math.min(room * 0.52, 0.34), -0.2, 0.95, 0]
          : [0.07, -0.5 + under * 0.46, Math.max(0.3, under * 1.02), 0]}
      {...props}
    />
  )
}
