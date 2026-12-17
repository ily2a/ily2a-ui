"use client"

import { Scene, type SceneBackgroundProps } from "@/components/ily2a/scene"

// A night city hanging upside down over you, its streets and windows running
// out to a low horizon. Windows light up round the pointer.

const CITY = `
const float BLOCK = 0.23;
const float FOCUS = 0.72;

void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * uResolution) / uResolution.y;
  float grain = hash(gl_FragCoord.xy + fract(uTime) * 61.0);
  float tall = uResolution.y / uPixel; // the scene's height, CSS px
  float horizon = uPlace.w;
  float sky = 0.5 - horizon;
  float h = (p.y - horizon) / sky; // 1 at the top, 0 at the horizon
  float mouth = exp(-pow((p.x - uPlace.x) / uPlace.z, 2.0));
  vec2 to = p - uPointer;
  float woke = exp(-dot(to, to) * 16.0) * uAwake;
  vec3 glow = uDeep * 0.9 + uViolet * 0.27 * (0.35 + 0.65 * mouth);
  vec3 col;

  if (h > 0.004) {
    // Rooftops hang nearer than the streets: nearest first, the first hit hides
    // the rest. Only found here and painted below, or Windows would compile the
    // painting five times.
    mat2 skew = mat2(0.86, 0.51, -0.51, 0.86);
    vec2 reach = skew * (vec2(p.x * 1.45 + uPointer.x * 0.02, FOCUS) / h);
    vec2 drift = vec2(40.0, 40.0 + uTime * 0.010);
    vec2 g = vec2(0.0);
    float layer = 0.0;
    float inside = 0.0;
    for (int k = 4; k >= 0; k--) {
      layer = float(k);
      g = (reach * (1.0 - layer * 0.075) + drift) / BLOCK;
      vec2 from = abs(fract(g) - 0.5);
      inside = max(from.x, from.y);
      if (inside <= 0.37 && hash(floor(g) + 3.7) >= 0.38 + layer * 0.13) break;
    }
    vec2 id = floor(g);
    vec2 q = fract(g) - 0.5;
    // CSS px a block covers, across and down, and a lamp's radius in them
    vec2 scale = vec2(h / 1.45, h * h * sky / FOCUS) * tall / (1.0 - layer * 0.075) * BLOCK;
    float least = min(scale.x, scale.y);
    float bulb = 0.9 + 1.5 * h;

    if (layer < 0.5 && inside > 0.40) {
      // Streets: a faint glow, and lights that travel
      vec2 gap = 0.5 - abs(q);
      bool down = gap.x < gap.y;
      float line = floor((down ? g.x : g.y) + 0.5);
      float lane = down ? g.y : g.x;
      float wide = min(gap.x, gap.y);
      float busy = hash(vec2(line, down ? 1.0 : 2.0));
      busy *= busy;
      float beat = lane * 7.0 + uTime * (busy > 0.4 ? 0.7 : -0.45);
      float away = (fract(beat) - 0.5) / 7.0;
      vec2 lamp = down ? vec2(fract(g.x + 0.5) - 0.5, away) : vec2(away, fract(g.y + 0.5) - 0.5);
      float car = smoothstep(bulb, bulb * 0.25, length((lamp * skew) * scale)) * step(0.35, hash(vec2(floor(beat), line)));
      col = uInk * 0.72;
      col += mix(uBrand, uLight, busy) * car * smoothstep(8.0, 26.0, least) * (0.5 + 1.1 * busy);
      col += mix(uViolet, uBrand, busy) * exp(-least * wide / (1.0 + 2.0 * h)) * (0.10 + 0.75 * busy);
      col += uViolet * exp(-wide * 30.0) * (0.03 + 0.42 * busy);
    } else {
      // Windows, or their average once they're smaller than a pixel
      vec2 w = (q + 0.5) * 5.0;
      vec2 room = floor(w) + id * 13.0 + layer * 31.0;
      float on = hash(room);
      float pane = smoothstep(bulb, bulb * 0.3, length(((fract(w) - 0.5) / 5.0 * skew) * scale)) * step(0.66 - 0.40 * woke, on);
      float lit = mix(pane, 0.09, smoothstep(4.0, 1.5, least / 5.0));
      float flicker = 0.75 + 0.25 * sin(uTime * (0.2 + on) + on * 90.0);
      col = uInk * (0.62 + 0.05 * layer) + uDeep * 0.12 * layer;
      col += mix(uViolet, mix(uBrand, uLight, hash(room + 5.0)), 0.25 + 0.75 * hash(room + 9.0))
           * lit * flicker * (0.45 + 0.8 * hash(room + 2.0)) * (1.0 + 0.8 * woke);
      col += uViolet * smoothstep(0.05, 0.0, 0.37 - inside) * 0.07 * step(0.5, layer);
    }
    // Haze thickens with distance
    col = mix(col, glow, exp(-h * 7.5) * 0.80);
    col *= 1.0 - 0.28 * smoothstep(0.3, 1.0, h);
  } else {
    // The air under it, and towers against the glow, thin ones past the others
    float under = max((horizon - p.y) * tall, 0.0);
    col = mix(uInk, glow, exp(-under / 70.0)) + uBrand * exp(-under / 12.0) * 0.28 * mouth;
    float across = p.x * tall;
    float crowd = 0.35 + noise(vec2(across * 0.008, 3.0));
    vec2 at = vec2(across / 17.0, across / 7.0 + 0.37);
    vec2 drop = vec2(20.0 * pow(hash(vec2(floor(at.x), 0.0)), 1.5), 44.0 * pow(hash(vec2(floor(at.y), 1.0)), 4.0)) * crowd;
    vec2 edge = max((abs(fract(at) - 0.5) - vec2(0.42, 0.14)) * vec2(17.0, 7.0), under - drop);
    float solid = smoothstep(0.7, -0.7, min(edge.x, edge.y));
    col = mix(col, uInk * 0.55 + uBrand * 0.45 * step(0.88, hash(floor(vec2(across, under) / 2.5))), solid);
  }

  col = mix(uInk, col, (0.25 + 0.75 * uOpen) * (1.0 - 0.80 * behindText(p)));
  finish(col, p, grain, 0.12);
}
`

export function CityBackground(props: SceneBackgroundProps) {
  return (
    <Scene
      fragment={CITY}
      maxPixels={1_700_000}
      place={({ half, right, room, beside, under }) =>
        // The glow's middle and its reach, and the horizon
        beside ? [right + room * 0.4, 0, half * 0.9, -0.24] : [half * 0.3, 0, half * 1.2, -0.5 + under * 0.3]}
      {...props}
    />
  )
}
