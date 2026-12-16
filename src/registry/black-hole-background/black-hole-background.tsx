"use client"

import { Scene, type SceneBackgroundProps } from "@/components/ily2a/scene"

// A black hole over a glittering plain. Light is bent for real (a ray per
// pixel, pulled in step by step), so the far side of the disc arches over the
// top. The disc's rim is made of little interface cards being dragged in.

const BLACK_HOLE = `
const float DISTANCE = 15.0;
const float INNER = 2.3;
const float OUTER = 11.5;

// One ring of the disc at its own speed, so it never winds itself into mush
float ring(float row, float angle, float per, float cells) {
  float r = max(row / per, 1.0);
  float x = (angle / TAU + uTime * 0.36 / pow(r, 1.5) + hash(vec2(row, 3.0))) * cells;
  float j = floor(x);
  float f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(hash(vec2(mod(j, cells), row)), hash(vec2(mod(j + 1.0, cells), row)), f);
}
float streak(float r, float angle, float per, float cells) {
  float row = floor(r * per);
  float f = fract(r * per);
  return mix(ring(row, angle, per, cells), ring(row + 1.0, angle, per, cells), f * f * (3.0 - 2.0 * f));
}

// Light and opacity where a ray meets the disc
vec4 disc(vec3 at, vec3 ray) {
  float r = length(at.xz);
  float angle = atan(at.z, at.x);
  float inside = smoothstep(INNER, INNER + 0.5, r) * smoothstep(OUTER, OUTER * 0.5, r);
  float broad = streak(r, angle, 1.6, 7.0);
  float fine = streak(r, angle, 7.0, 16.0);
  float heat = pow(INNER / r, 1.25);
  float matter = inside * (0.16 + 1.25 * broad * broad) * (0.35 + 0.95 * fine);

  vec3 tint = prism(0.34 - r * 0.075 + broad * 0.42 + uTime * 0.02, 0.06);
  tint = mix(tint, uLight, smoothstep(0.45, 1.0, heat) * 0.75);
  // The side coming at you burns brighter
  float toward = dot(normalize(vec3(-at.z, 0.0, at.x)), normalize(ray));
  float beam = pow(1.0 - 0.52 * toward, 2.0);
  vec3 light = tint * matter * (0.35 + 2.6 * heat) * beam;

  // Cards, drifting in
  float lane = r / 0.62 + uTime * 0.10;
  float id = floor(lane);
  float count = floor(26.0 + 16.0 * hash(vec2(id, 1.0)));
  float along = (angle / TAU + uTime * (0.010 + 0.014 * hash(vec2(id, 2.0)))) * count;
  vec2 cell = vec2(mod(floor(along), count), id);
  vec2 q = (vec2(fract(along), fract(lane)) - 0.5) * vec2(TAU * r / count / 0.62, 1.0);
  float kind = hash(cell + 3.0);
  vec2 size = vec2(0.30 + 0.34 * hash(cell + 9.0), 0.17 + 0.15 * kind);
  float card = box(q, size, 0.07);
  float here = step(0.50, hash(cell)) * smoothstep(4.3, 6.0, r) * smoothstep(OUTER + 1.0, OUTER - 2.0, r);
  float face = smoothstep(0.03, -0.03, card) * here;
  float lines = smoothstep(0.03, -0.01, box(q - vec2(-size.x * 0.25, size.y * 0.35), vec2(size.x * 0.5, 0.035), 0.02))
              + smoothstep(0.03, -0.01, box(q - vec2(size.x * 0.45, -size.y * 0.45), vec2(size.x * 0.3, 0.06), 0.04));
  vec3 skin = ramp(hash(cell + 5.0) * 0.62) * (0.32 + 0.6 * kind * kind);
  skin = mix(skin, uLight, clamp(lines, 0.0, 1.0) * 0.5);
  skin += uLight * smoothstep(0.05, 0.0, abs(card)) * 0.35;
  light = mix(light, skin * beam, face * 0.9);
  return vec4(light, clamp(matter * 0.9 + face, 0.0, 1.0));
}

void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * uResolution) / uResolution.y;
  float grain = hash(gl_FragCoord.xy + fract(uTime) * 61.0);
  vec2 centre = uPlace.xy - uPointer * 0.012;
  float size = uPlace.z;
  float horizon = uPlace.w;
  vec3 col = vec3(0.0);

  if (p.y > horizon - 0.002) {
    // The camera: a little above the disc, head tipped, nudged by the pointer
    float tip = 0.40 + 0.02 * sin(uTime * 0.13);
    float above = 0.135 + 0.02 * sin(uTime * 0.17) + uPointer.y * 0.05;
    vec2 s = turn(tip) * (p - centre) * (2.6 / (DISTANCE * size));
    vec3 ray = normalize(vec3(s, 1.0));
    vec3 at = vec3(0.0, 0.0, -DISTANCE);
    mat2 lean = turn(above);
    ray.yz = lean * ray.yz;
    at.yz = lean * at.yz;

    vec3 spun = cross(at, ray);
    float pull = dot(spun, spun);
    float through = 1.0;
    bool fell = false;
    for (int i = 0; i < 64; i++) {
      float r2 = dot(at, at);
      float r = sqrt(r2);
      if (r < 1.02) { fell = true; break; }
      if (r > DISTANCE + 2.0 && dot(at, ray) > 0.0) break;
      float stride = clamp((r - 0.7) * 0.17, 0.06, 1.8);
      ray += -1.5 * pull * at / (r2 * r2 * r) * stride;
      vec3 next = at + ray * stride;
      if (next.y * at.y < 0.0) {
        vec3 hit = mix(at, next, at.y / (at.y - next.y));
        float far = length(hit.xz);
        if (far > INNER && far < OUTER + 1.0) {
          vec4 d = disc(hit, ray);
          col += d.rgb * through;
          through *= 1.0 - d.a * 0.85;
        }
      }
      at = next;
      if (through < 0.03) break;
    }
    float reach = length(p - centre) / size;
    if (!fell) {
      vec3 dir = normalize(ray);
      vec2 sky = vec2(atan(dir.x, dir.z), asin(clamp(dir.y, -1.0, 1.0))) * 2.2;
      float px = uPixel / uResolution.y;
      vec3 behind = starField(sky * 34.0, 0.34, 34.0 * px * 1.2) + starField(sky * 13.0 + 4.7, 0.18, 13.0 * px * 1.3) * 1.5;
      float up = max(p.y - horizon, 0.0);
      behind += mix(uInk * 0.5, uDeep * 0.8, exp(-up * 4.0));
      behind += mix(uShade, uViolet, 0.5) * 0.26 * exp(-up * 8.0);
      col += behind * through;
      // Its glow on the air
      col += mix(uViolet, uBrand, 0.4) * 0.22 * exp(-max(reach - 1.0, 0.0) * 1.2);
    }
    col *= mix(0.15, 1.0, uOpen);
  }

  // The plain
  float d = horizon - p.y;
  if (d > -0.002) {
    float depth = 1.0 / (max(d, 0.0) + 0.03);
    float lit = exp(-pow((p.x - centre.x) / (0.34 + d * 1.6), 2.0));
    float dune = fbm(vec2((p.x - centre.x) * depth * 0.20 + 9.0, depth * 0.55));
    vec2 cell = floor(gl_FragCoord.xy / (uPixel * 1.25));
    float speck = hash(cell);
    float blink = 0.5 + 0.5 * sin(uTime * (1.2 + speck * 3.0) + hash(cell + 5.0) * 40.0);
    float spark = smoothstep(0.93, 1.0, speck) * blink;
    float near = exp(-dot(p - uPointer, p - uPointer) * 34.0) * uAwake;
    vec3 ground = uInk * (0.45 + 0.4 * dune);
    vec3 spill = prism((p.x - centre.x) * 1.1 + dune * 0.6 + uTime * 0.04, 0.07);
    ground += spill * lit * (0.10 + 0.42 * dune * dune) * exp(-d * 3.5) * uOpen;
    ground += mix(spill, uLight, speck) * spark * (0.06 + 0.9 * lit * dune + 0.7 * near) * uOpen;
    ground += uLight * exp(-max(d, 0.0) * 190.0) * lit * 0.5 * uOpen;
    col = mix(col, ground, smoothstep(-0.0012, 0.0012, d));
  }

  // Someone, watching
  float tall = size * 0.62;
  vec2 who = (p - vec2(centre.x - size * 0.9, horizon - tall * 0.07)) / tall;
  float soft = uPixel / uResolution.y / tall;
  float shadow = exp(-abs(who.x + who.y * 0.25) * 9.0) * smoothstep(0.02, -0.02, who.y) * exp(min(who.y, 0.0) * 1.6);
  col *= 1.0 - 0.6 * shadow;
  col = mix(col, uInk * 0.25, smoothstep(soft, -soft, person(who)));

  col *= 1.0 - 0.62 * behindText(p);
  finish(col, p, grain, 0.5 * (horizon + 0.5));
}
`

export function BlackHoleBackground(props: SceneBackgroundProps) {
  return (
    <Scene
      fragment={BLACK_HOLE}
      maxPixels={1_000_000}
      place={({ right, room, beside, under }) =>
        beside
          ? [right + Math.min(room * 0.5, 0.26), 0.07, Math.min(0.125, room * 0.36), -0.33]
          : [0.06, -0.5 + under * 0.62, Math.max(0.045, under * 0.17), -0.5 + under * 0.24]}
      {...props}
    />
  )
}
