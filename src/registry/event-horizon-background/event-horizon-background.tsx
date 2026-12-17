"use client"

import { Scene, type SceneBackgroundProps } from "@/components/ily2a/scene"

// A black hole seen as its event horizon, a thin ring of light. The night sky
// bends around it, and light orbits it, faster the closer it is. It turns on
// its own: no pointer.

const EVENT_HORIZON = `
// Streaks along the circle. Each radius turns at its own speed, which would
// wind them up for good, so two copies take turns: one fades out and starts
// over while the other shows.
float orbit(vec2 dir, float t) {
  float speed = 0.50 / pow(max(t, 0.6), 1.5);
  float v = 0.0;
  for (int i = 0; i < 2; i++) {
    float phase = fract(uTime / 14.0 + float(i) * 0.5);
    vec2 q = turn((0.5 - phase) * 14.0 * (speed - 0.36) - uTime * 0.36 - float(i) * 2.4) * dir;
    v += (noise(q * 2.2 + t * 21.0) * 0.6 + noise(q * 5.0 - t * 47.0 + 9.0) * 0.4) * (1.0 - abs(phase * 2.0 - 1.0));
  }
  return v;
}

// The sky behind it: a band of dust and stars, level with the ring. q: in radii
vec3 sky(vec2 q, float px) {
  float cloud = fbm(q * vec2(1.7, 3.1) + 5.0);
  float band = exp(-pow(q.y * 1.5 + (cloud - 0.5) * 0.9, 2.0));
  float dust = fbm(q * vec2(3.6, 7.5) + 20.0);
  vec3 c = mix(uDeep * 0.30, mix(uShade, uViolet, 0.55) * 0.62, band * cloud);
  c *= 1.0 - 0.62 * smoothstep(0.45, 0.75, dust) * band;
  c += uBrand * pow(band * cloud, 3.0) * 0.9;
  return c + starField(q * 8.0, 0.20, px * 8.0) + starField(q * 3.4 + 40.0, 0.30, px * 3.4) * 1.3;
}

void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * uResolution) / uResolution.y;
  float grain = hash(gl_FragCoord.xy + fract(uTime) * 61.0);
  float radius = uPlace.z;
  float px = uPixel / (uResolution.y * radius); // one CSS pixel, in radii
  vec2 d = (p - uPlace.xy) / radius;
  float t = max(length(d), 0.004);
  vec2 dir = d / t;

  // A point lens: what shows at t is really at bent. Inside the ring it's mirrored.
  float bent = t - 1.0 / t;
  float stretch = clamp(t / max(abs(bent), 0.004) * 0.6, 1.0, 2.2);
  vec3 col = sky(dir * bent + vec2(uTime * 0.04, 0.0), px * stretch);
  float inside = smoothstep(1.0, 0.97, t);
  // Too much sky squeezed into the middle: it goes dark instead
  col *= mix(1.0, smoothstep(0.30, 0.95, t) * 0.62, inside);
  col = mix(uInk * 0.55, col, mix(1.0, 0.25 + 0.75 * smoothstep(0.25, 0.8, t), inside));

  // The ring. Brightest at its sides, where the band runs into it.
  float angle = atan(dir.y, dir.x);
  float sides = pow(abs(dir.x), 5.0);
  float streak = t > 0.45 && t < 2.1 ? smoothstep(0.42, 0.78, orbit(dir, t)) : 0.0;
  // A brighter stretch going round with it
  float front = 0.5 + 0.5 * cos(angle - uTime * 0.36);
  float heat = 0.55 + 0.75 * front * front;
  // Never thinner than a pixel can show, however small the ring
  float thin = max(0.0075, px * 0.6);
  float off = (t - 1.0) / thin;
  float wide = 1.0 + 1.1 * sides + 0.9 * front * front;
  float lap = smoothstep(0.0, 1.0, uOpen * 1.4 - 0.4 * abs(angle) / 3.1416);
  float core = exp(-pow(off / (1.5 * wide), 2.0));
  float outer = exp(-pow((off - 4.5 * wide) / (1.8 * wide), 2.0));
  float inner = exp(-pow((off + 5.0 * wide) / (2.2 * wide), 2.0));
  vec3 ring = uLight * core * (0.55 + 0.45 * heat);
  ring += mix(uViolet, uBrand, 0.25) * outer * (0.30 + 0.75 * streak) * heat;
  ring += mix(uCool, uViolet, 0.35) * inner * (0.20 + 0.65 * streak) * heat;
  ring += mix(uViolet, uBrand, streak) * exp(-abs(off) / (11.0 + 12.0 * sides)) * (0.08 + 0.75 * streak * heat);
  // The wider disc, thinning outwards
  ring += mix(uViolet, uBrand, streak * 0.6) * smoothstep(1.0, 1.06, t) * exp(-(t - 1.0) * 5.5) * streak * 0.42;
  ring += uViolet * exp(-abs(t - 1.0) / 0.26) * 0.15;
  col += ring * lap;

  // The sky thins out to the sides, and a soft limit keeps it under the ring
  float wing = max(abs(d.x) - 1.05, 0.0) * radius / uPlace.w;
  col = mix(uInk * 0.85, col, 0.22 + 0.78 * exp(-wing * wing));
  float bright = dot(col, vec3(0.2126, 0.7152, 0.0722));
  float most = mix(0.34, 0.13, behindText(p));
  float soft = most * (1.0 - exp(-bright / most));
  col *= mix(1.0, soft / max(bright, 0.001), smoothstep(1.10, 1.40, t));

  finish(col, p, grain, 0.10);
}
`

export function EventHorizonBackground(props: SceneBackgroundProps) {
  return (
    <Scene
      fragment={EVENT_HORIZON}
      maxPixels={1_500_000}
      place={({ half, right, room, beside, under }) =>
        beside
          ? [right + room * 0.5, 0, Math.min(0.31, room * 0.36), Math.max(0.5, half * 0.6)]
          : [0, -0.5 + under * 0.52, Math.min(half * 0.66, under * 0.36), half * 1.4]}
      {...props}
    />
  )
}
