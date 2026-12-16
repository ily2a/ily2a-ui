"use client"

import { Scene, type SceneBackgroundProps } from "@/components/ily2a/scene"

// A head made of night sky, facing the words. From the eyes up its signal
// breaks into waves of split light, and now and then it locks and the face
// comes back. The pointer near it steadies it.

type Point = readonly [down: number, across: number]

// The outline, in head heights: how far below the crown, then where the edge is.
const FACE: readonly Point[] = [
  [0, 0.04], [0.02, -0.07], [0.05, -0.155], [0.1, -0.235], [0.16, -0.29], [0.24, -0.33], [0.32, -0.348],
  [0.385, -0.36], [0.415, -0.362], [0.455, -0.338], [0.49, -0.35], [0.55, -0.398], [0.595, -0.44], [0.62, -0.444],
  [0.642, -0.405], [0.66, -0.372], [0.69, -0.384], [0.715, -0.398], [0.735, -0.372], [0.755, -0.386], [0.785, -0.382],
  [0.815, -0.348], [0.85, -0.354], [0.895, -0.362], [0.935, -0.34], [0.965, -0.28], [0.995, -0.18], [1.04, -0.095],
  [1.12, -0.07], [1.25, -0.068], [1.36, -0.09], [1.44, -0.16], [1.54, -0.31], [1.7, -0.5], [1.95, -0.64],
]
const BACK: readonly Point[] = [
  [0, 0.06], [0.02, 0.18], [0.05, 0.265], [0.1, 0.345], [0.16, 0.395], [0.24, 0.432], [0.33, 0.447], [0.43, 0.443],
  [0.53, 0.42], [0.63, 0.38], [0.73, 0.33], [0.83, 0.295], [0.95, 0.28], [1.08, 0.285], [1.2, 0.315], [1.3, 0.385],
  [1.38, 0.5], [1.46, 0.65], [1.56, 0.78], [1.7, 0.88], [1.95, 0.95],
]
const ROWS = 128
const SPAN = 1.95

function edgeAt(points: readonly Point[], down: number) {
  const next = Math.max(1, points.findIndex(([y]) => y >= down))
  const [y0, x0] = points[next - 1] ?? [0, 0]
  const [y1, x1] = points[next] ?? [1, 0]
  return x0 + (x1 - x0) * Math.min(1, Math.max(0, (down - y0) / (y1 - y0)))
}

/**
 * Face and back edge, one pair per row. A uniform, not a table in the shader:
 * Windows copies a constant array for every pixel, which tripled the frame time.
 */
const OUTLINE = Array.from({ length: ROWS }, (_, row) => {
  const down = (row / (ROWS - 1)) * SPAN - 1e-6
  return [edgeAt(FACE, down), edgeAt(BACK, down)]
}).flat()

const UNIFORMS = { uOutline: OUTLINE }

const SIGNAL = `
uniform vec2 uOutline[${ROWS}];

vec2 edges(float v) {
  float t = clamp(v / ${SPAN.toFixed(2)}, 0.0, 1.0) * ${(ROWS - 1).toFixed(1)};
  int i = int(min(floor(t), ${(ROWS - 2).toFixed(1)}));
  return mix(uOutline[i], uOutline[i + 1], t - float(i));
}

// How far the row at v slips sideways: a travelling zigzag with a wandering reach
float slip(float v) {
  float zone = smoothstep(-0.06, 0.10, v) * smoothstep(0.69, 0.50, v);
  float w = v * 40.0 - uTime * 1.5;
  float zig = asin(sin(w) * 0.97) / 1.4;
  float reach = 0.30 + 1.15 * noise(vec2(v * 7.0 - uTime * 0.35, 2.0));
  return (zig + 0.22 * sin(v * 95.0 + uTime * 3.2)) * reach * zone;
}

// A tilted ring of split light round the head; w: whether this part passes in front
vec4 halo(vec2 q, float tilt, float squash, float radius, float seed) {
  q = turn(tilt) * q;
  vec2 e = vec2(q.x, q.y * squash);
  float a = atan(e.y, e.x);
  float off = abs(length(e) - radius);
  float beads = 0.45 + 0.55 * sin(a * 9.0 + seed + uTime * 1.3);
  float fade = 0.25 + 0.75 * pow(0.5 + 0.5 * sin(a + uTime * 0.7 + seed), 2.0);
  float glow = exp(-off * 46.0) * 0.55 + exp(-off * 190.0);
  return vec4(prism(a / TAU * 2.0 + seed + uTime * 0.12, 0.12) * glow * fade * (0.5 + 0.8 * beads), step(q.y, 0.0));
}

void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * uResolution) / uResolution.y;
  float grain = hash(gl_FragCoord.xy + fract(uTime) * 61.0);
  float size = uPlace.z;
  vec2 drift = uPointer * 0.012;

  // The head's own space: x across, v down from the crown
  vec2 q = (p - uPlace.xy + drift) / size;
  q.y -= 0.012 * sin(uTime * 0.8);
  float v = -q.y;

  // Broken most of the time; it locks for a moment every so often
  float lock = smoothstep(0.72, 0.95, sin(uTime * 0.52 - 0.9));
  float steady = smoothstep(size * 0.9, size * 0.25, length(uPointer - (uPlace.xy - vec2(0.0, size * 0.4)))) * uAwake;
  float broken = uOpen * (1.0 - 0.93 * max(lock, steady));

  // Sky: black above, dusk below
  float low = smoothstep(0.42, -0.5, p.y);
  vec3 col = mix(uInk * 0.5, uDeep, low * 0.9);
  col += uViolet * 0.30 * low * low * (0.6 + 0.4 * noise(p * 1.4 + uTime * 0.03));
  col += mix(uViolet, uBrand, 0.4) * 0.20 * exp(-length(q - vec2(0.05, -0.45)) * 1.5);
  vec2 sky = p + drift * 0.5;
  col += stars(sky, 34.0, 0.34) + stars(sky + 4.7, 13.0, 0.16) * 1.5;

  vec2 eyes = q - vec2(0.03, -0.36);
  vec4 ringA = halo(eyes, -0.16 + 0.05 * sin(uTime * 0.4), 4.6, 0.82, 0.0);
  vec4 ringB = halo(eyes + vec2(0.0, 0.13), 0.12 + 0.05 * sin(uTime * 0.33 + 2.0), 6.4, 0.66, 2.4);
  vec4 ringC = halo(eyes - vec2(0.0, 0.17), 0.07 + 0.04 * sin(uTime * 0.5 + 4.0), 7.5, 0.58, 4.1);
  float shown = uOpen * 0.75;
  col += (ringA.rgb * (1.0 - ringA.w) + ringB.rgb * (1.0 - ringB.w) + ringC.rgb * (1.0 - ringC.w)) * shown;

  if (v > -0.08 && abs(q.x) < 1.6) {
    float full = slip(v);
    float s = full * broken * 0.40;
    float x = q.x - s;
    vec2 e = edges(v);
    float inner = min(x - e.x, e.y - x);
    float wild = clamp(abs(full) * 1.2, 0.0, 1.0) * broken;
    float torn = smoothstep(0.70, 0.48, v) * broken;
    // Torn rows end in a smear, whole ones in a clean edge
    float soft = uPixel / uResolution.y / size * 1.3 + torn * (0.012 + 0.10 * wild);
    float cover = smoothstep(-soft, soft, inner) * smoothstep(-0.004, 0.012, v);

    // Night inside, with a little form: light wraps from the face side
    float across = clamp((x - e.x) / max(e.y - e.x, 0.01), 0.0, 1.0);
    vec3 body = mix(uInk * 0.55, uDeep * 0.55, smoothstep(0.2, 1.6, v));
    float wrap = smoothstep(0.55, 0.02, across) * (0.35 + 0.65 * fbm(vec2(x * 3.0 + 2.0, v * 3.0 - uTime * 0.05)));
    body += mix(uViolet, uBrand, 0.35) * wrap * 0.42;
    body += uCool * smoothstep(0.72, 1.0, across) * 0.10;
    body += stars(vec2(x, v) * size + 2.0, 46.0, 0.5) * 1.2;

    // Dust of light, thick along the edge
    vec2 cell = floor(gl_FragCoord.xy / (uPixel * 1.2));
    float speck = hash(cell);
    float blink = 0.5 + 0.5 * sin(uTime * (1.2 + speck * 3.0) + hash(cell + 5.0) * 40.0);
    float rim = exp(-max(inner, 0.0) * 26.0);
    body += uLight * step(0.985 - 0.40 * rim, speck) * (0.15 + 0.85 * blink) * (0.16 + 0.85 * rim);
    body += mix(uBrand, uLight, 0.5) * exp(-max(inner, 0.0) * 120.0) * 0.5;

    // The torn signal: the same waves, as ribbons of split light
    // bands that follow each zigzag, every one its own colour, running sideways
    float lane = v * 15.0 + s * 3.4 + 0.5 * sin(x * 3.0 + uTime * 0.7);
    float row = floor(lane);
    float f = fract(lane);
    float flow = mix(noise(vec2(x * 2.2 - uTime * 0.9, row * 3.7)), noise(vec2(x * 2.2 - uTime * 0.9, row * 3.7 + 3.7)), smoothstep(0.55, 1.0, f));
    vec3 wave = prism(lane * 0.17 + flow * 0.55 - uTime * 0.07, 0.10);
    wave *= 0.10 + 1.7 * smoothstep(0.22, 0.85, flow);
    float thread = 0.5 + 0.5 * sin(lane * 25.0);
    wave *= (0.60 + 0.55 * thread) * (0.45 + 0.75 * smoothstep(0.0, 0.35, f));
    wave += uLight * smoothstep(0.10, 0.0, abs(f - 0.12)) * flow * 0.55;
    wave += stars(vec2(x, v * 2.0) * size + 6.0, 60.0, 0.5);
    body = mix(body, wave, torn * 0.92);
    col = mix(col, body, cover);

    // What the waves throw off
    float stray = exp(-max(-inner, 0.0) * 7.0) * torn * wild * (1.0 - cover);
    col += uLight * step(0.965, speck) * blink * stray;
    col += wave * stray * 0.22;
  }

  col += (ringA.rgb * ringA.w + ringB.rgb * ringB.w + ringC.rgb * ringC.w) * shown;
  col *= 1.0 - 0.45 * behindText(p);
  finish(col, p, grain, 0.16);
}
`

export function SignalBackground(props: SceneBackgroundProps) {
  return (
    <Scene
      fragment={SIGNAL}
      maxPixels={1_700_000}
      uniforms={UNIFORMS}
      place={({ half, right, room, beside, under }) =>
        beside
          ? [right + Math.min(room * 0.54, 0.36), 0.3, Math.min(0.42, room * 0.9), -0.5]
          : [half * 0.3, -0.5 + under * 0.95, Math.max(0.12, under * 0.72), -0.5]}
      {...props}
    />
  )
}
