#include "Ily2aScene.h"

// A night city hanging upside down over you, its streets and windows running
// out to a low horizon.

namespace {

constant float BLOCK = 0.23;
constant float FOCUS = 0.72;

} // namespace

[[ stitchable ]] half4 cityScene(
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
    float tall = scene.size.y / scene.pixel; // the scene's height, points
    float horizon = scene.place.w;
    float sky = 0.5 - horizon;
    float h = (p.y - horizon) / sky; // 1 at the top, 0 at the horizon
    float mouth = exp(-pow((p.x - scene.place.x) / scene.place.z, 2.0));
    float3 glow = scene.deep * 0.9 + scene.violet * 0.27 * (0.35 + 0.65 * mouth);
    float3 col;

    if (h > 0.004) {
        // Rooftops hang nearer than the streets: nearest first, the first hit hides
        // the rest. Only found here and painted below, or Windows would compile the
        // painting five times.
        float2x2 skew = float2x2(float2(0.86, 0.51), float2(-0.51, 0.86));
        float2 reach = skew * (float2(p.x * 1.45, FOCUS) / h);
        float2 drift = float2(40.0, 40.0 + scene.time * 0.010);
        float2 g = float2(0.0);
        float layer = 0.0;
        float inside = 0.0;
        for (int k = 4; k >= 0; k--) {
            layer = float(k);
            g = (reach * (1.0 - layer * 0.075) + drift) / BLOCK;
            float2 from = abs(fract(g) - 0.5);
            inside = max(from.x, from.y);
            if (inside <= 0.37 && hash(floor(g) + 3.7) >= 0.38 + layer * 0.13) break;
        }
        float2 id = floor(g);
        float2 q = fract(g) - 0.5;
        // points a block covers, across and down, and a lamp's radius in them
        float2 scale = float2(h / 1.45, h * h * sky / FOCUS) * tall / (1.0 - layer * 0.075) * BLOCK;
        float least = min(scale.x, scale.y);
        float bulb = 0.9 + 1.5 * h;

        if (layer < 0.5 && inside > 0.40) {
            // Streets: a faint glow, and lights that travel
            float2 gap = 0.5 - abs(q);
            bool down = gap.x < gap.y;
            float line = floor((down ? g.x : g.y) + 0.5);
            float lane = down ? g.y : g.x;
            float wide = min(gap.x, gap.y);
            float busy = hash(float2(line, down ? 1.0 : 2.0));
            busy *= busy;
            float beat = lane * 7.0 + scene.time * (busy > 0.4 ? 0.7 : -0.45);
            float away = (fract(beat) - 0.5) / 7.0;
            float2 lamp = down ? float2(fract(g.x + 0.5) - 0.5, away) : float2(away, fract(g.y + 0.5) - 0.5);
            float car = ease(bulb, bulb * 0.25, length((lamp * skew) * scale)) * step(0.35, hash(float2(floor(beat), line)));
            col = scene.ink * 0.72;
            col += mix(scene.brand, scene.light, busy) * car * ease(8.0, 26.0, least) * (0.5 + 1.1 * busy);
            col += mix(scene.violet, scene.brand, busy) * exp(-least * wide / (1.0 + 2.0 * h)) * (0.10 + 0.75 * busy);
            col += scene.violet * exp(-wide * 30.0) * (0.03 + 0.42 * busy);
        } else {
            // Windows, or their average once they're smaller than a pixel
            float2 w = (q + 0.5) * 5.0;
            float2 room = floor(w) + id * 13.0 + layer * 31.0;
            float on = hash(room);
            float pane = ease(bulb, bulb * 0.3, length(((fract(w) - 0.5) / 5.0 * skew) * scale)) * step(0.66, on);
            float lit = mix(pane, 0.09, ease(4.0, 1.5, least / 5.0));
            float flicker = 0.75 + 0.25 * sin(scene.time * (0.2 + on) + on * 90.0);
            col = scene.ink * (0.62 + 0.05 * layer) + scene.deep * 0.12 * layer;
            col += mix(scene.violet, mix(scene.brand, scene.light, hash(room + 5.0)), 0.25 + 0.75 * hash(room + 9.0))
                * lit * flicker * (0.45 + 0.8 * hash(room + 2.0));
            col += scene.violet * ease(0.05, 0.0, 0.37 - inside) * 0.07 * step(0.5, layer);
        }
        // Haze thickens with distance
        col = mix(col, glow, exp(-h * 7.5) * 0.80);
        col *= 1.0 - 0.28 * ease(0.3, 1.0, h);
    } else {
        // The air under it, and towers against the glow, thin ones past the others
        float under = max((horizon - p.y) * tall, 0.0);
        col = mix(scene.ink, glow, exp(-under / 70.0)) + scene.brand * exp(-under / 12.0) * 0.28 * mouth;
        float across = p.x * tall;
        float crowd = 0.35 + noise(float2(across * 0.008, 3.0));
        float2 at = float2(across / 17.0, across / 7.0 + 0.37);
        float2 drop = float2(20.0 * pow(hash(float2(floor(at.x), 0.0)), 1.5), 44.0 * pow(hash(float2(floor(at.y), 1.0)), 4.0)) * crowd;
        float2 edge = max((abs(fract(at) - 0.5) - float2(0.42, 0.14)) * float2(17.0, 7.0), under - drop);
        float solid = ease(0.7, -0.7, min(edge.x, edge.y));
        col = mix(col, scene.ink * 0.55 + scene.brand * 0.45 * step(0.88, hash(floor(float2(across, under) / 2.5))), solid);
    }

    col = mix(scene.ink, col, (0.25 + 0.75 * scene.open) * (1.0 - 0.80 * behindText(scene, p)));
    return finish(scene, col, p, grain, 0.12);
}
