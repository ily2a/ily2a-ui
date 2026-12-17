"use client"

import { Scene, type SceneBackgroundProps } from "@/components/ily2a/scene"

// Wide beams of light run over a dark plane into a black hole. Each pixel's ray
// is bent on its way, so they curl over its edge and the far side of the plane
// wraps round the top. In the scene, the hole's radius is 1.

const BEAMS = `
const float AWAY = 9.0;  // the camera's distance
const float ABOVE = 1.5; // and its height over the plane

// The plane's light where a ray lands. rgb, and how solid it is.
vec4 beams(vec2 at) {
  float r = length(at);
  float x = at.x + 0.10 * at.y;
  float wander = uTime * 0.045;
  float wide = noise(vec2(x * 0.92 + 3.0, wander));
  float fine = noise(vec2(x * 2.6 + 40.0, wander * 1.7));
  float beam = smoothstep(0.36, 0.70, wide * 0.74 + fine * 0.26);
  // Light rushing along them, into the hole
  float rush = noise(vec2(x * 1.3 + 9.0, at.y * 0.32 - uTime * 0.85));
  float silk = noise(vec2(x * 11.0, at.y * 0.10 - uTime * 0.30));
  vec3 tone = mix(ramp(x * 0.21 + fine * 0.22 - uTime * 0.012), uViolet * 1.15, 0.38);
  vec3 c = tone * beam * (0.75 + 0.85 * rush) * (0.86 + 0.28 * silk);
  c += mix(uBrand, uLight, 0.6) * pow(beam, 4.0) * smoothstep(0.50, 0.85, fine) * (0.35 + 0.65 * rush);
  c += uViolet * 0.05 * (0.4 + wide);
  float rim = smoothstep(1.5, 2.5, r);
  float far = exp(-max(r - 5.5, 0.0) * 0.20);
  c *= 1.0 + 0.8 * exp(-pow((r - 2.7) / 0.8, 2.0));
  return vec4(c * far, rim * mix(0.35, 0.96, far) * smoothstep(21.0, 8.0, r));
}

void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * uResolution) / uResolution.y;
  float grain = hash(gl_FragCoord.xy + fract(uTime) * 61.0);

  // The hole's shadow spans 2.6 radii at this distance. The plane tips with the pointer.
  vec2 s = (p - uPlace.xy) / uPlace.z * 0.30;
  s = turn(-0.16 + 0.025 * sin(uTime * 0.11) - 0.05 * clamp(uPointer.x, -1.0, 1.0) * uAwake) * s;

  vec3 eye = vec3(0.0, ABOVE, -sqrt(AWAY * AWAY - ABOVE * ABOVE));
  vec3 ahead = -eye / AWAY;
  vec3 side = vec3(1.0, 0.0, 0.0);
  vec3 ray = normalize(ahead + side * s.x + cross(ahead, side) * s.y);

  vec3 pos = eye;
  vec3 spin = cross(pos, ray);
  float pull = -1.5 * dot(spin, spin);
  vec2 first = vec2(0.0);
  vec2 second = vec2(0.0);
  int hits = 0;
  bool caught = false;
  for (int i = 0; i < 64; i++) {
    float r2 = dot(pos, pos);
    float r = sqrt(r2);
    if (r < 1.0) { caught = true; break; }
    // Out of reach, or the plane's been crossed twice: nothing more to find
    if (hits > 1 || (r > 21.0 && dot(pos, ray) > 0.0)) break;
    float go = clamp(r * 0.15, 0.06, 4.0);
    ray += pos * (pull / (r2 * r2 * r)) * go;
    vec3 next = pos + ray * go;
    if (pos.y * next.y < 0.0) {
      vec3 hit = mix(pos, next, pos.y / (pos.y - next.y));
      if (hits == 0) first = hit.xz; else second = hit.xz;
      hits++;
    }
    pos = next;
  }

  vec3 col = uInk * 0.62;
  if (!caught) {
    vec3 d = normalize(ray);
    if (d.z > 0.15) col += stars(d.xy / d.z * uPlace.z / 0.30 + vec2(uTime * 0.001, 0.0), 40.0, 0.26) * 0.9;
    col += uDeep * 0.30 * exp(-abs(d.y) * 5.0);
  }
  // Far one first, the near one over it
  if (hits > 1) { vec4 b = beams(second); col = mix(col, b.rgb * uOpen, b.a); }
  if (hits > 0) { vec4 b = beams(first); col = mix(col, b.rgb * uOpen, b.a); }

  // Behind the words a soft limit, so the beams keep their shape under it
  float bright = dot(col, vec3(0.2126, 0.7152, 0.0722));
  float most = mix(1.6, 0.10, behindText(p));
  col *= most * (1.0 - exp(-bright / most)) / max(bright, 0.001);

  finish(col, p, grain, 0.14);
}
`

export function BeamsBackground(props: SceneBackgroundProps) {
  return (
    <Scene
      fragment={BEAMS}
      maxPixels={1_000_000}
      place={({ half, right, room, beside, under }) =>
        beside
          ? [right + Math.min(room * 0.5, 0.45), 0.06, Math.min(0.2, room * 0.32), 0]
          : [half * 0.15, -0.5 + under * 0.62, Math.min(half * 0.5, under * 0.26), 0]}
      {...props}
    />
  )
}
