#include <metal_stdlib>
#include <SwiftUI/SwiftUI_Metal.h>
using namespace metal;

// A black hole seen as its event horizon, a thin ring of light. The night sky bends
// around it, and light orbits it, faster the closer it is. The web's shader, in Metal.
// Drawn in units of the height, from the centre, y up.

namespace {

struct Sky {
    float time;
    float3 deep, shade, violet, brand, cool, light;
};

float hash(float2 p) {
    float3 q = fract(float3(p.xyx) * 0.1031);
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
}

float noise(float2 p) {
    float2 i = floor(p);
    float2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float low = mix(hash(i), hash(i + float2(1.0, 0.0)), f.x);
    float high = mix(hash(i + float2(0.0, 1.0)), hash(i + float2(1.0, 1.0)), f.x);
    return mix(low, high, f.y);
}

float fbm(float2 p) {
    return (noise(p) * 0.5 + noise(p * 2.03 + 17.1) * 0.25 + noise(p * 4.12 + 41.7) * 0.125) / 0.875;
}

float square(float x) { return x * x; }

// smoothstep, defined when the edges run backwards too.
float ease(float from, float to, float x) {
    float t = saturate((x - from) / (to - from));
    return t * t * (3.0 - 2.0 * t);
}

float box(float2 p, float2 b, float r) {
    float2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

float2x2 turn(float a) {
    float c = cos(a);
    float s = sin(a);
    return float2x2(float2(c, s), float2(-s, c));
}

float3 starField(float2 g, float density, float px, Sky sky) {
    float2 id = floor(g);
    float h = hash(id);
    if (h > density) return float3(0.0);
    float2 at = float2(hash(id + 7.3), hash(id + 3.1)) * 0.7 + 0.15;
    float size = hash(id + 11.7);
    float core = ease(px * (0.7 + size * 0.8), 0.0, length(fract(g) - at));
    float twinkle = 0.65 + 0.35 * sin(sky.time * (0.6 + size * 1.5) + h * 900.0);
    return mix(sky.cool, sky.light, size) * core * twinkle * (0.25 + 0.75 * size * size);
}

// Streaks along the circle. Each radius turns at its own speed, which would wind them up
// for good, so two copies take turns: one fades out and starts over while the other shows.
float orbit(float2 dir, float t, float time) {
    float speed = 0.50 / pow(max(t, 0.6), 1.5);
    float v = 0.0;
    for (int i = 0; i < 2; i++) {
        float phase = fract(time / 14.0 + float(i) * 0.5);
        float2 q = turn((0.5 - phase) * 14.0 * (speed - 0.36) - time * 0.36 - float(i) * 2.4) * dir;
        v += (noise(q * 2.2 + t * 21.0) * 0.6 + noise(q * 5.0 - t * 47.0 + 9.0) * 0.4) * (1.0 - abs(phase * 2.0 - 1.0));
    }
    return v;
}

// The sky behind it: a band of dust and stars, level with the ring. q: in radii
float3 skyAt(float2 q, float px, Sky sky) {
    float cloud = fbm(q * float2(1.7, 3.1) + 5.0);
    float band = exp(-square(q.y * 1.5 + (cloud - 0.5) * 0.9));
    float dust = fbm(q * float2(3.6, 7.5) + 20.0);
    float3 c = mix(sky.deep * 0.30, mix(sky.shade, sky.violet, 0.55) * 0.62, band * cloud);
    c *= 1.0 - 0.62 * ease(0.45, 0.75, dust) * band;
    c += sky.brand * pow(band * cloud, 3.0) * 0.9;
    return c + starField(q * 8.0, 0.20, px * 8.0, sky) + starField(q * 3.4 + 40.0, 0.30, px * 3.4, sky) * 1.3;
}

} // namespace

[[ stitchable ]] half4 eventHorizon(
    float2 position, half4 colour,
    float2 size, float2 scale, float time, float open, float4 text, float4 place,
    half4 inkColour, half4 deep, half4 shade, half4 violet, half4 brand, half4 cool, half4 light
) {
    Sky sky = { time, float3(deep.rgb), float3(shade.rgb), float3(violet.rgb), float3(brand.rgb), float3(cool.rgb), float3(light.rgb) };
    float3 ink = float3(inkColour.rgb);

    float2 p = float2(position.x - 0.5 * size.x, 0.5 * size.y - position.y) / size.y;
    float grain = hash(floor(position * scale.x) + fract(time) * 61.0);
    float radius = place.z;
    float px = 1.0 / (size.y * radius); // one point, in radii
    float2 d = (p - place.xy) / radius;
    float t = max(length(d), 0.004);
    float2 dir = d / t;

    // A point lens: what shows at t is really at bent. Inside the ring it's mirrored.
    float bent = t - 1.0 / t;
    float stretch = clamp(t / max(abs(bent), 0.004) * 0.6, 1.0, 2.2);
    float3 col = skyAt(dir * bent + float2(time * 0.04, 0.0), px * stretch, sky);
    float inside = ease(1.0, 0.97, t);
    // Too much sky squeezed into the middle: it goes dark instead
    col *= mix(1.0, ease(0.30, 0.95, t) * 0.62, inside);
    col = mix(ink * 0.55, col, mix(1.0, 0.25 + 0.75 * ease(0.25, 0.8, t), inside));

    // The ring. Brightest at its sides, where the band runs into it.
    float angle = atan2(dir.y, dir.x);
    float sides = pow(abs(dir.x), 5.0);
    float streak = t > 0.45 && t < 2.1 ? ease(0.42, 0.78, orbit(dir, t, time)) : 0.0;
    // A brighter stretch going round with it
    float front = 0.5 + 0.5 * cos(angle - time * 0.36);
    float heat = 0.55 + 0.75 * front * front;
    // Never thinner than a pixel can show, however small the ring
    float thin = max(0.0075, px * 0.6);
    float off = (t - 1.0) / thin;
    float wide = 1.0 + 1.1 * sides + 0.9 * front * front;
    float lap = ease(0.0, 1.0, open * 1.4 - 0.4 * abs(angle) / M_PI_F);
    float core = exp(-square(off / (1.5 * wide)));
    float outer = exp(-square((off - 4.5 * wide) / (1.8 * wide)));
    float inner = exp(-square((off + 5.0 * wide) / (2.2 * wide)));
    float3 ring = sky.light * core * (0.55 + 0.45 * heat);
    ring += mix(sky.violet, sky.brand, 0.25) * outer * (0.30 + 0.75 * streak) * heat;
    ring += mix(sky.cool, sky.violet, 0.35) * inner * (0.20 + 0.65 * streak) * heat;
    ring += mix(sky.violet, sky.brand, streak) * exp(-abs(off) / (11.0 + 12.0 * sides)) * (0.08 + 0.75 * streak * heat);
    // The wider disc, thinning outwards
    ring += mix(sky.violet, sky.brand, streak * 0.6) * ease(1.0, 1.06, t) * exp(-(t - 1.0) * 5.5) * streak * 0.42;
    ring += sky.violet * exp(-abs(t - 1.0) / 0.26) * 0.15;
    col += ring * lap;

    // The sky thins out to the sides, and a soft limit keeps it under the ring
    float wing = max(abs(d.x) - 1.05, 0.0) * radius / place.w;
    col = mix(ink * 0.85, col, 0.22 + 0.78 * exp(-wing * wing));
    float bright = dot(col, float3(0.2126, 0.7152, 0.0722));
    // Where the words are, it holds back
    float2 mid = (text.xy + text.zw) * 0.5;
    float2 reach = (text.zw - text.xy) * 0.5;
    float behindText = ease(0.26, -0.05, box(p - mid, reach * float2(0.92, 0.8), 0.12));
    float most = mix(0.34, 0.13, behindText);
    float soft = most * (1.0 - exp(-bright / most));
    col *= mix(1.0, soft / max(bright, 0.001), ease(1.10, 1.40, t));

    // The film finish, ending in the page's own colour
    col *= 1.0 - 0.30 * ease(0.55, 1.25, length(p * float2(0.85, 1.1)));
    col += (grain - 0.5) * 0.040;
    col = mix(ink, col, ease(0.0, 0.10, p.y + 0.5));
    return half4(half3(saturate(col)), 1.0);
}
