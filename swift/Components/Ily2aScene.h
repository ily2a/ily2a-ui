#ifndef ILY2A_SCENE_H
#define ILY2A_SCENE_H

#include <metal_stdlib>
#include <SwiftUI/SwiftUI_Metal.h>
using namespace metal;

// What every scene shares: the noise, the split light, stars, the little figure, and the film
// finish. A scene is drawn in units of its height, from its centre, y up, and in seven colours,
// from ink, the page's own, to light. The web's shaders, in Metal.

namespace {

constant float TAU = 6.2831853;

struct Scene {
    float2 size;  // in pixels
    float pixel;  // pixels in a point
    float time;
    float open;   // 0 to 1 over the first seconds
    float4 text;  // the words' box: left, bottom, right, top
    float4 place; // x, y, size, horizon
    float3 ink, deep, shade, violet, brand, cool, light;
};

// smoothstep, defined when the edges run backwards too.
[[maybe_unused]] float ease(float from, float to, float x) {
    float t = saturate((x - from) / (to - from));
    return t * t * (3.0 - 2.0 * t);
}
[[maybe_unused]] float wrap(float x, float by) {
    return x - by * floor(x / by);
}
[[maybe_unused]] float hash(float2 p) {
    float3 q = fract(float3(p.xyx) * 0.1031);
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
}
[[maybe_unused]] float noise(float2 p) {
    float2 i = floor(p);
    float2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    // hash() at the four corners at once: the same numbers, and much less to compile
    float4 x = fract((i.x + float4(0.0, 1.0, 0.0, 1.0)) * 0.1031);
    float4 y = fract((i.y + float4(0.0, 0.0, 1.0, 1.0)) * 0.1031);
    float4 d = x * (y + 33.33) + y * (x + 33.33) + x * (x + 33.33);
    float4 h = fract((x + y + 2.0 * d) * (x + d));
    h.xy = mix(h.xz, h.yw, f.x);
    return mix(h.x, h.y, f.y);
}
[[maybe_unused]] float fbm(float2 p) {
    return (noise(p) * 0.5 + noise(p * 2.03 + 17.1) * 0.25 + noise(p * 4.12 + 41.7) * 0.125) / 0.875;
}
[[maybe_unused]] float box(float2 p, float2 b, float r) {
    float2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
[[maybe_unused]] float2x2 turn(float a) {
    float c = cos(a);
    float s = sin(a);
    return float2x2(float2(c, s), float2(-s, c));
}

// The colours as a loop: violet, brand, light, cool, dark, and round.
[[maybe_unused]] float3 ramp(Scene scene, float t) {
    t = fract(t) * 5.0;
    float3 c = mix(scene.violet, scene.brand, ease(0.0, 1.0, t));
    c = mix(c, scene.light, ease(1.0, 2.0, t));
    c = mix(c, mix(scene.cool, scene.brand, 0.35), ease(2.0, 3.0, t));
    c = mix(c, mix(scene.deep, scene.violet, 0.3), ease(3.0, 4.0, t));
    return mix(c, scene.violet, ease(4.0, 5.0, t));
}
// Glass bends each channel by its own amount: where the ramp turns, it splits.
[[maybe_unused]] float3 prism(Scene scene, float t, float split) {
    float3 c = ramp(scene, t);
    return mix(c, float3(ramp(scene, t + split).r, c.g, ramp(scene, t - split).b), 0.6);
}

// px: how much of a cell one point covers
[[maybe_unused]] float3 starField(Scene scene, float2 g, float density, float px) {
    float2 id = floor(g);
    float h = hash(id);
    if (h > density) return float3(0.0);
    float2 at = float2(hash(id + 7.3), hash(id + 3.1)) * 0.7 + 0.15;
    float2 d = fract(g) - at;
    float size = hash(id + 11.7);
    float core = ease(px * (0.7 + size * 0.8), 0.0, length(d));
    float twinkle = 0.65 + 0.35 * sin(scene.time * (0.6 + size * 1.5) + h * 900.0);
    return mix(scene.cool, scene.light, size) * core * twinkle * (0.25 + 0.75 * size * size);
}
[[maybe_unused]] float3 stars(Scene scene, float2 p, float cells, float density) {
    return starField(scene, p * cells, density, cells / scene.size.y * scene.pixel);
}

// Someone in a long coat with their back to you, feet at 0, one unit tall
[[maybe_unused]] float person(float2 q) {
    float x = abs(q.x);
    float y = q.y;
    float wide = mix(0.048, 0.066, ease(0.02, 0.40, y));
    wide = mix(wide, mix(0.108, 0.082, ease(0.36, 0.62, y)), ease(0.350, 0.362, y));
    wide = mix(wide, 0.118, ease(0.58, 0.76, y));
    wide *= sqrt(clamp((0.862 - y) / 0.085, 0.0, 1.0));
    float d = max(max(x - wide, -y), y - 0.862);
    d = max(d, 0.010 - x - step(0.36, y));
    d = min(d, box(q - float2(0.0, 0.86), float2(0.027, 0.05), 0.02));
    return min(d, (length((q - float2(0.0, 0.932)) * float2(1.16, 1.0)) - 0.066) * 0.9);
}

// Where the hero's words are, so a scene can hold back behind them
[[maybe_unused]] float behindText(Scene scene, float2 p) {
    float2 mid = (scene.text.xy + scene.text.zw) * 0.5;
    float2 reach = (scene.text.zw - scene.text.xy) * 0.5;
    return ease(0.26, -0.05, box(p - mid, reach * float2(0.92, 0.8), 0.12));
}

[[maybe_unused]] half4 finish(Scene scene, float3 col, float2 p, float grain, float melt) {
    col *= 1.0 - 0.30 * ease(0.55, 1.25, length(p * float2(0.85, 1.1)));
    col += (grain - 0.5) * 0.040;
    // The scene ends in the page's own colour
    col = mix(scene.ink, col, ease(0.0, melt, p.y + 0.5));
    return half4(half3(saturate(col)), 1.0);
}

} // namespace

#endif
