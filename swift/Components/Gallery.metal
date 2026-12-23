#include "Ily2aScene.h"

// An endless gallery of tall glass panes on a wet floor, gliding past on both
// sides of the words. Each pane opens on another sky.

namespace {

constant float GAP = 2.7;   // between one pair of panes and the next
constant float SPEED = 0.42;
constant float EYE = 0.62;

// The sky behind a pane. d: where you look, u: across the pane and up it
float3 world(Scene scene, float2 id, float2 d, float2 u) {
    float kind = floor(hash(id) * 5.0);
    float seed = hash(id + 4.0) * 40.0;
    float rise = u.y;
    float3 c;
    if (kind < 1.0) {
        // A night full of stars, with a milky way
        c = mix(scene.deep * 0.8, scene.ink * 0.5, rise);
        float way = fbm(d * 3.5 + seed) * exp(-pow((d.x * 1.1 + d.y - 2.2 + 0.2 * sin(seed)) * 2.6, 2.0));
        c += mix(scene.violet, scene.brand, 0.5) * way * 0.75;
        c += starField(scene, d * 60.0 + seed, 0.55, 0.16) * 1.3;
    } else if (kind < 2.0) {
        // Dusk, with lit clouds
        c = mix(scene.light, scene.brand, ease(0.12, 0.34, rise));
        c = mix(c, scene.violet, ease(0.28, 0.66, rise));
        c = mix(c, scene.deep, ease(0.6, 1.05, rise));
        float cloud = ease(0.50, 0.78, fbm(float2(d.x * 3.0 + scene.time * 0.05, d.y * 7.0) + seed));
        c = mix(c, mix(scene.light, scene.brand, 0.3), cloud * 0.75);
    } else if (kind < 3.0) {
        // A moon over black water
        c = mix(scene.shade * 0.7, scene.ink * 0.45, ease(0.15, 0.8, rise));
        float m = length((u - float2(0.5, 0.62)) * float2(1.0, 2.6));
        c += scene.light * (ease(0.15, 0.135, m) + 0.28 * exp(-m * 5.0));
        float glint = exp(-pow((u.x - 0.5) * 6.0, 2.0)) * step(0.5, noise(float2(u.x * 14.0, rise * 130.0 - scene.time * 1.5)));
        c = mix(c, scene.ink * 0.5 + scene.light * glint * 0.7, step(rise, 0.22));
    } else if (kind < 4.0) {
        // High cloud in daylight
        c = mix(scene.brand, scene.violet, ease(0.1, 1.0, rise));
        float cloud = ease(0.42, 0.75, fbm(d * float2(7.0, 12.0) + seed + float2(scene.time * 0.06, 0.0)));
        c = mix(c, scene.light, cloud * 0.8);
    } else {
        // Split light, hung like a curtain
        float f = fbm(float2(d.x * 2.4 + seed, d.y * 0.9 + scene.time * 0.08));
        float fold = 0.5 + 0.5 * sin(d.x * 26.0 + f * 16.0 + scene.time * 0.5);
        c = prism(scene, d.x * 0.8 + d.y * 0.5 + f * 1.2 + fold * 0.10 - scene.time * 0.07, 0.08);
        c *= (0.22 + 0.95 * fold * fold) * (0.35 + 0.85 * ease(0.2, 0.75, f));
    }
    // Most worlds have hills
    float hill = 0.10 + 0.09 * fbm(float2(d.x * 2.6 + seed, 3.0));
    if (kind != 2.0 && kind < 4.0) c = mix(c, scene.ink * 0.45, ease(0.006, -0.006, rise - hill));
    return c;
}

// The first pane a ray meets: its colour, and in w how much of it there is
float4 panes(Scene scene, float2 ray, float tall, float px) {
    float go = scene.time * SPEED + 40.0;
    float passed = floor(go / GAP);
    float side = ray.x < 0.0 ? -1.0 : 1.0;
    float dx = abs(ray.x);
    // Found first, painted after: Windows unrolls this loop, and whatever is in it
    bool found = false;
    float s = 0.0;
    float y = 0.0;
    float depth = 0.0;
    float2 id = float2(0.0);
    for (int i = 0; i < 8; i++) {
        float z = float(i) * GAP - fract(go / GAP) * GAP + 0.4;
        float2 far = float2(1.55, z + 1.15);
        float2 span = float2(1.02, -1.15);
        s = (dx * far.y - far.x) / (span.x - dx * span.y);
        if (s < 0.0 || s > 1.0) continue;
        depth = far.y + s * span.y;
        if (depth < 0.15) continue;
        y = EYE + ray.y * depth;
        if (y < 0.0 || y > tall) continue;
        id = float2(float(i) + passed, side * 3.0 + 7.0);
        found = true;
        break;
    }
    if (!found) return float4(0.0);
    float3 c = world(scene, id, float2(side * dx * 1.3, ray.y * 1.1) + 1.0, float2(s, y / tall));
    // Up close a pane fills the side of the screen: hold its light back
    c = c / (1.0 + c * 0.45) * mix(0.70, 1.0, ease(1.2, 3.6, depth));
    float thin = px * depth * 1.1;
    float edge = min(min(s, 1.0 - s) * 1.5, min(y, tall - y));
    float3 rim = mix(scene.light, side > 0.0 ? scene.brand : scene.cool, 0.35);
    c += rim * (ease(thin * 1.6, thin * 0.4, edge) * 1.1 + 0.30 * exp(-edge * 16.0));
    return float4(c, ease(GAP * 7.2, GAP * 3.0, depth) * ease(0.15, 0.9, depth));
}

} // namespace

[[ stitchable ]] half4 galleryScene(
    float2 position, half4 colour,
    float2 viewSize, float2 density, float seconds, float opened, float4 words, float4 stage,
    half4 c1, half4 c2, half4 c3, half4 c4, half4 c5, half4 c6, half4 c7
) {
    Scene scene = {
        viewSize * density.x, density.y, seconds, opened, words, stage,
        float3(c1.rgb), float3(c2.rgb), float3(c3.rgb), float3(c4.rgb), float3(c5.rgb), float3(c6.rgb), float3(c7.rgb),
    };
    float2 frag = float2(position.x, viewSize.y - position.y) * density.x;
    float2 p = (frag - 0.5 * scene.size) / scene.size.y;
    float grain = hash(frag + fract(scene.time) * 61.0);
    float horizon = scene.place.w;
    float focal = scene.place.z;
    float tall = 3.7 * scene.open * (2.0 - scene.open) + 0.01;
    float px = scene.pixel / scene.size.y / focal;
    float2 ray = (p - float2(scene.place.x, horizon)) / focal;

    // Sky, its moon, and an arc of split light
    float up = max(p.y - horizon, 0.0);
    float3 col = mix(scene.ink * 0.6, mix(scene.deep, scene.violet, 0.25), exp(-up * 2.6));
    col += mix(scene.shade, scene.violet, 0.5) * 0.40 * exp(-up * 8.0);

    // Under the horizon: wet stone, the panes standing in it upside down
    bool stony = p.y <= horizon;
    float depth = EYE / max(-ray.y, 0.004);
    float2 at = float2(ray.x * depth, depth + scene.time * SPEED);
    float wet = stony ? fbm(at * float2(2.2, 1.3)) : 0.0;
    float2 look = ray;
    if (stony) {
        float ripple = (noise(float2(at.x * 5.0, at.y * 9.0)) - 0.5) * 0.10 + (wet - 0.5) * 0.08;
        look = float2(ray.x * (1.0 + ripple * 0.5) + ripple * 0.3, -ray.y * (1.0 + ripple));
    }
    // Once for both, as the function is copied wherever it's called
    float4 seen = panes(scene, look, tall, stony ? px * 4.0 : px);

    if (!stony) {
        float2 high = p;
        col += stars(scene, high, 34.0, 0.3) + stars(scene, high + 4.7, 13.0, 0.14) * 1.4;
        float2 m = p - scene.place.xy;
        float r = length(m);
        float moon = ease(0.036, 0.0345, r);
        if (r < 0.04) col = mix(col, mix(scene.brand, scene.light, 0.35 + 0.9 * fbm(m * 60.0 + 3.0)), moon);
        col += scene.brand * 0.40 * exp(-max(r - 0.034, 0.0) * 22.0) * (1.0 - moon);
        float bow = length(p - float2(scene.place.x - 0.16, horizon - 0.12)) - 0.50;
        float band = exp(-pow(bow / 0.030, 2.0)) * ease(horizon, horizon + 0.12, p.y) * ease(-0.25, 0.3, p.x - scene.place.x);
        col += prism(scene, bow * 9.0 + 0.3, 0.16) * band * 0.40 * scene.open;

        col = mix(col, seen.rgb, seen.a);
    } else {
        float3 shine = seen.rgb * seen.a * 0.50 * exp(ray.y * 0.55) * (0.55 + 0.7 * wet);
        col = scene.ink * 0.55 + scene.deep * 0.30 * exp(-(horizon - p.y) * 5.0) + shine;
        col += mix(scene.shade, scene.violet, 0.5) * 0.30 * exp(ray.y * 9.0);

        // The way through: slabs of night sky
        float path = abs(at.x);
        float slab = fract(at.y * 0.8);
        float row = floor(at.y * 0.8);
        float w = px * depth;
        float within = ease(0.80 + w, 0.80 - w, path);
        float stone = within * ease(0.0, 0.03 + w, slab) * ease(1.0, 0.88 - w, slab);
        float speck = hash(floor(at * 42.0));
        float blink = 0.5 + 0.5 * sin(scene.time * 2.0 + speck * 300.0);
        float3 night = scene.ink * 0.32 + mix(scene.brand, scene.light, speck) * step(0.965, speck) * blink * 0.9 * exp(-depth * 0.10);
        night += prism(scene, at.x * 0.5 + row * 0.21 + 0.3, 0.08) * 0.16 * ease(0.5, 0.8, noise(float2(at.x * 1.3 + row, row * 3.1)));
        col = mix(col, night + shine * 0.5, stone * 0.94);
        col += scene.light * ease(0.05 + w * 1.5, 0.0, slab - 0.02) * within * 0.34 * exp(-depth * 0.16);
    }
    col += scene.light * exp(-abs(p.y - horizon) * 230.0) * 0.30 * exp(-abs(p.x - scene.place.x) * 2.2) * scene.open;

    col *= 1.0 - 0.74 * behindText(scene, p);
    return finish(scene, col, p, grain, 0.14);
}
