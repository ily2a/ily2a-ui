"use client"

import { Scene, type SceneBackgroundProps } from "@/components/ily2a/scene"

// A curved wall of old screens in the dark, each playing its own sky, over a
// wet floor. They rest behind the words and wake round the pointer.

const WALL = `
struct Screen { vec2 id; vec2 at; vec2 size; };

// Big cells, some of them split in four
Screen find(vec2 g) {
  vec2 id = floor(g);
  vec2 f = fract(g);
  float scale = 1.0;
  if (hash(id + 2.0) > 0.36) {
    f *= 2.0;
    id = id * 2.0 + floor(f) + 400.0;
    f = fract(f);
    scale = 0.5;
  }
  vec2 nudge = (vec2(hash(id + 1.0), hash(id + 6.0)) - 0.5) * 0.14;
  vec2 size = vec2(0.30 + 0.07 * hash(id + 8.0), 0.29 + 0.06 * hash(id + 9.0));
  return Screen(id, (f - 0.5 - nudge) * scale, size * scale);
}

// What a screen plays. u: -1 to 1 across its glass
vec3 show(vec2 id, vec2 u) {
  // Each changes channel on its own clock, through a burst of static
  float clock = uTime * 0.16 + hash(id + 3.0) * 9.0;
  float channel = floor(clock);
  float kind = floor(hash(id + channel * 1.7) * 6.0);
  float seed = hash(id + channel) * 30.0;
  vec2 q = u * 0.5 + 0.5;
  vec3 c;
  if (kind < 2.0) {
    // A sky
    c = mix(uLight, uBrand, smoothstep(0.05, 0.4, q.y));
    c = mix(c, uViolet, smoothstep(0.3, 1.0, q.y) * (0.5 + 0.5 * hash(id + 5.0)));
    float cloud = smoothstep(0.45, 0.75, fbm(vec2(q.x * 2.4 + uTime * 0.10, q.y * 4.5) + seed));
    c = mix(c, uLight, cloud * 0.85);
    c = mix(c, uInk * 0.6, smoothstep(0.02, -0.02, q.y - 0.16 - 0.10 * noise(vec2(q.x * 3.0 + seed, 1.0))));
  } else if (kind < 3.0) {
    // Test bars
    float bar = floor(q.x * 7.0) / 7.0;
    c = mix(ramp(bar + 0.04), ramp(bar + 0.5) * 0.5, step(q.y, 0.24));
  } else if (kind < 4.0) {
    // Split light, flowing
    float f = fbm(q * 1.8 + seed + vec2(uTime * 0.12, 0.0));
    c = prism(q.x * 0.5 + q.y * 0.6 + f * 1.3 - uTime * 0.12, 0.08) * (0.45 + 0.8 * f);
  } else if (kind < 5.0) {
    // A moon over water
    float m = length(u - vec2(0.0, 0.3));
    c = mix(uShade * 0.8, uInk, q.y);
    c += uLight * (smoothstep(0.20, 0.17, m) + 0.22 * exp(-m * 3.0));
    c += uLight * step(q.y, 0.3) * exp(-u.x * u.x * 14.0) * step(0.5, noise(vec2(q.x * 12.0, q.y * 40.0 - uTime * 2.0))) * 0.8;
  } else {
    // The logo's block and its square
    c = mix(uDeep, uViolet * 0.7, q.y);
    float s = box(u - vec2(-0.06, -0.06), vec2(0.40, 0.46), 0.06);
    s = max(s, -box(u - vec2(0.34, 0.40), vec2(0.28, 0.28), 0.06));
    float chip = box(u - vec2(0.27, 0.36 + 0.05 * sin(uTime * 1.6 + seed)), vec2(0.13), 0.04);
    c = mix(c, prism(u.x * 0.4 + u.y * 0.5 + uTime * 0.15, 0.07) * 1.1, smoothstep(0.03, -0.03, min(s, chip)));
  }
  float snow = smoothstep(0.35, 0.0, fract(clock) / 0.16);
  c = mix(c, mix(uShade, uLight, hash(floor(u * 46.0) + floor(uTime * 24.0))), snow * 0.8);
  // Scanlines, a slow roll, and the glass's dark corners
  c *= 0.86 + 0.14 * sin(u.y * 90.0);
  c *= 1.0 + 0.28 * exp(-pow((fract(q.y - uTime * 0.13 - seed) - 0.5) * 9.0, 2.0));
  return c * (1.0 - 0.45 * pow(max(abs(u.x), abs(u.y)), 5.0));
}

vec3 wall(vec2 p) {
  // You stand in the middle of a round room
  vec3 ray = normalize(vec3(p.x * 1.15, p.y - uPlace.y, 1.0));
  float a = atan(ray.x, ray.z) + uTime * 0.006 + uPointer.x * 0.012;
  vec2 g = vec2(a * 1.12, ray.y / length(ray.xz) * 1.30) * uPlace.z + vec2(20.5, 10.1);
  Screen s = find(g);
  float edge = box(s.at, s.size, 0.035);
  float px = uPlace.z * 1.3 * uPixel / uResolution.y;

  vec2 off = p - uPointer;
  float woke = exp(-dot(off, off) * 22.0) * uAwake;
  float mood = 0.50 + 0.50 * sin(uTime * (0.25 + 0.3 * hash(s.id)) + hash(s.id + 12.0) * TAU);
  float start = hash(s.id + 31.0) * 0.8;
  float on = step(0.16, hash(s.id + 21.0)) * smoothstep(start, start + 0.2, uOpen);
  float power = on * (0.40 + 0.45 * mood) + woke * 0.9;
  power *= 1.0 - 0.90 * behindText(p) * (1.0 - woke * 0.55);

  // The racks between: lamps, panel lines, a cable here and there
  vec3 col = uInk * 0.30;
  vec2 rack = g * 15.0;
  vec2 id = floor(rack);
  float lamp = smoothstep(0.17, 0.05, length(fract(rack) - 0.5)) * step(0.80, hash(id));
  float lit = step(0.35, hash(id + floor(uTime * (0.5 + 1.6 * hash(id + 2.0)))));
  col += mix(uViolet, uLight, hash(id + 4.0)) * lamp * lit * 0.55;
  float plate = step(0.55, hash(floor(rack * vec2(0.25, 0.5)) + 9.0));
  col += uShade * 0.10 * plate * step(0.42, abs(fract(rack.y * 0.5) - 0.5));
  float cable = abs(fract(g.y * 0.5 + 0.16 * sin(g.x * 1.9 + 1.0) + 0.05 * sin(g.x * 5.0)) - 0.5);
  col += uBrand * 0.10 * smoothstep(px * 1.4, 0.0, cable);

  // The set round each screen, then its picture
  float shell = box(s.at, s.size + 0.028, 0.05);
  col = mix(col, uInk * 0.9 + uShade * 0.12 * (0.5 + s.at.y * 2.0), smoothstep(px, -px, shell));
  col += uBrand * 0.22 * smoothstep(px * 1.6, 0.0, abs(shell));
  float glass = smoothstep(px, -px, edge);
  if (glass > 0.0) col = mix(col, show(s.id, s.at / s.size) * power * 1.18 + uDeep * 0.22, glass);
  vec3 average = mix(uViolet, uBrand, 0.35 + 0.4 * hash(s.id + 14.0));
  return col + average * exp(-max(edge, 0.0) * 13.0) * power * 0.34 * (1.0 - glass);
}

void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * uResolution) / uResolution.y;
  float grain = hash(gl_FragCoord.xy + fract(uTime) * 61.0);
  float horizon = uPlace.w;
  // The floor keeps a long, broken copy of the wall. One call for both: Windows
  // copies a function wherever it's called, and this one is slow to compile.
  float d = horizon - p.y;
  vec2 at = p;
  if (d >= 0.0) {
    float shake = (noise(vec2(p.x * 26.0, d * 210.0 - uTime * 0.6)) - 0.5) * (0.010 + d * 0.16);
    at = vec2(p.x + shake, horizon + d * 1.5 + abs(shake) + 0.06);
  }
  vec3 col = wall(at);
  if (d < 0.0) {
    col *= 0.35 + 0.65 * smoothstep(0.0, 0.10, -d);
  } else {
    col = uInk * 0.30 + col * 0.42 * exp(-d * 5.5);
    col += mix(uViolet, uBrand, 0.4) * 0.10 * exp(-d * 14.0);
  }

  // Someone in front of it all
  float tall = 0.17;
  vec2 who = (p - vec2(uPlace.x, horizon - 0.028)) / tall;
  float soft = uPixel / uResolution.y / tall;
  float figure = person(who);
  float mirror = person(vec2(who.x + 0.05 * sin(who.y * 30.0 + uTime), -who.y));
  col *= 1.0 - 0.7 * smoothstep(0.05, -0.05, mirror) * step(who.y, 0.0);
  col = mix(col, uInk * 0.12, smoothstep(soft, -soft, figure));
  col += uBrand * 0.35 * smoothstep(soft * 2.0, 0.0, abs(figure)) * step(0.37, who.y);

  finish(col, p, grain, 0.10);
}
`

export function WallBackground(props: SceneBackgroundProps) {
  return (
    <Scene
      fragment={WALL}
      maxPixels={1_700_000}
      place={({ half, right, room, beside, under }) =>
        beside ? [right + Math.min(room * 0.5, 0.24), -0.14, 4.4, -0.36] : [half * 0.5, -0.2, 5.6, -0.5 + under * 0.3]}
      {...props}
    />
  )
}
