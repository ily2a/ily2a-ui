#include "Ily2aScene.h"

// A black hole over a glittering plain. Light is bent for real (a ray per
// pixel, pulled in step by step), so the far side of the disc arches over the
// top. The disc's rim is made of little interface cards being dragged in.

namespace {

constant float DISTANCE = 15.0;
constant float INNER = 2.3;
constant float OUTER = 11.5;

// One ring of the disc at its own speed, so it never winds itself into mush
float ring(Scene scene, float row, float angle, float per, float cells) {
    float r = max(row / per, 1.0);
    float x = (angle / TAU + scene.time * 0.36 / pow(r, 1.5) + hash(float2(row, 3.0))) * cells;
    float j = floor(x);
    float f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(hash(float2(wrap(j, cells), row)), hash(float2(wrap(j + 1.0, cells), row)), f);
}
float streak(Scene scene, float r, float angle, float per, float cells) {
    float row = floor(r * per);
    float f = fract(r * per);
    return mix(ring(scene, row, angle, per, cells), ring(scene, row + 1.0, angle, per, cells), f * f * (3.0 - 2.0 * f));
}

// Light and opacity where a ray meets the disc
float4 disc(Scene scene, float3 at, float3 ray) {
    float r = length(at.xz);
    float angle = atan2(at.z, at.x);
    float inside = ease(INNER, INNER + 0.5, r) * ease(OUTER, OUTER * 0.5, r);
    float broad = streak(scene, r, angle, 1.6, 7.0);
    float fine = streak(scene, r, angle, 7.0, 16.0);
    float heat = pow(INNER / r, 1.25);
    float matter = inside * (0.16 + 1.25 * broad * broad) * (0.35 + 0.95 * fine);

    float3 tint = prism(scene, 0.34 - r * 0.075 + broad * 0.42 + scene.time * 0.02, 0.06);
    tint = mix(tint, scene.light, ease(0.45, 1.0, heat) * 0.75);
    // The side coming at you burns brighter
    float toward = dot(normalize(float3(-at.z, 0.0, at.x)), normalize(ray));
    float beam = pow(1.0 - 0.52 * toward, 2.0);
    float3 light = tint * matter * (0.35 + 2.6 * heat) * beam;

    // Cards, drifting in
    float lane = r / 0.62 + scene.time * 0.10;
    float id = floor(lane);
    float count = floor(26.0 + 16.0 * hash(float2(id, 1.0)));
    float along = (angle / TAU + scene.time * (0.010 + 0.014 * hash(float2(id, 2.0)))) * count;
    float2 cell = float2(wrap(floor(along), count), id);
    float2 q = (float2(fract(along), fract(lane)) - 0.5) * float2(TAU * r / count / 0.62, 1.0);
    float kind = hash(cell + 3.0);
    float2 size = float2(0.30 + 0.34 * hash(cell + 9.0), 0.17 + 0.15 * kind);
    float card = box(q, size, 0.07);
    float here = step(0.50, hash(cell)) * ease(4.3, 6.0, r) * ease(OUTER + 1.0, OUTER - 2.0, r);
    float face = ease(0.03, -0.03, card) * here;
    float lines = ease(0.03, -0.01, box(q - float2(-size.x * 0.25, size.y * 0.35), float2(size.x * 0.5, 0.035), 0.02))
                            + ease(0.03, -0.01, box(q - float2(size.x * 0.45, -size.y * 0.45), float2(size.x * 0.3, 0.06), 0.04));
    float3 skin = ramp(scene, hash(cell + 5.0) * 0.62) * (0.32 + 0.6 * kind * kind);
    skin = mix(skin, scene.light, clamp(lines, 0.0, 1.0) * 0.5);
    skin += scene.light * ease(0.05, 0.0, abs(card)) * 0.35;
    light = mix(light, skin * beam, face * 0.9);
    return float4(light, clamp(matter * 0.9 + face, 0.0, 1.0));
}

} // namespace

[[ stitchable ]] half4 blackHoleScene(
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
    float2 centre = scene.place.xy;
    float size = scene.place.z;
    float horizon = scene.place.w;
    float3 col = float3(0.0);

    if (p.y > horizon - 0.002) {
        // The camera: a little above the disc, head tipped
        float tip = 0.40 + 0.02 * sin(scene.time * 0.13);
        float above = 0.135 + 0.02 * sin(scene.time * 0.17);
        float2 s = turn(tip) * (p - centre) * (2.6 / (DISTANCE * size));
        float3 ray = normalize(float3(s, 1.0));
        float3 at = float3(0.0, 0.0, -DISTANCE);
        float2x2 lean = turn(above);
        ray.yz = lean * ray.yz;
        at.yz = lean * at.yz;

        float3 spun = cross(at, ray);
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
            float3 next = at + ray * stride;
            if (next.y * at.y < 0.0) {
                float3 hit = mix(at, next, at.y / (at.y - next.y));
                float far = length(hit.xz);
                if (far > INNER && far < OUTER + 1.0) {
                    float4 d = disc(scene, hit, ray);
                    col += d.rgb * through;
                    through *= 1.0 - d.a * 0.85;
                }
            }
            at = next;
            if (through < 0.03) break;
        }
        float reach = length(p - centre) / size;
        if (!fell) {
            float3 dir = normalize(ray);
            float2 sky = float2(atan2(dir.x, dir.z), asin(clamp(dir.y, -1.0, 1.0))) * 2.2;
            float px = scene.pixel / scene.size.y;
            float3 behind = starField(scene, sky * 34.0, 0.34, 34.0 * px * 1.2) + starField(scene, sky * 13.0 + 4.7, 0.18, 13.0 * px * 1.3) * 1.5;
            float up = max(p.y - horizon, 0.0);
            behind += mix(scene.ink * 0.5, scene.deep * 0.8, exp(-up * 4.0));
            behind += mix(scene.shade, scene.violet, 0.5) * 0.26 * exp(-up * 8.0);
            col += behind * through;
            // Its glow on the air
            col += mix(scene.violet, scene.brand, 0.4) * 0.22 * exp(-max(reach - 1.0, 0.0) * 1.2);
        }
        col *= mix(0.15, 1.0, scene.open);
    }

    // The plain
    float d = horizon - p.y;
    if (d > -0.002) {
        float depth = 1.0 / (max(d, 0.0) + 0.03);
        float lit = exp(-pow((p.x - centre.x) / (0.34 + d * 1.6), 2.0));
        float dune = fbm(float2((p.x - centre.x) * depth * 0.20 + 9.0, depth * 0.55));
        float2 cell = floor(frag / (scene.pixel * 1.25));
        float speck = hash(cell);
        float blink = 0.5 + 0.5 * sin(scene.time * (1.2 + speck * 3.0) + hash(cell + 5.0) * 40.0);
        float spark = ease(0.93, 1.0, speck) * blink;
        float3 ground = scene.ink * (0.45 + 0.4 * dune);
        float3 spill = prism(scene, (p.x - centre.x) * 1.1 + dune * 0.6 + scene.time * 0.04, 0.07);
        ground += spill * lit * (0.10 + 0.42 * dune * dune) * exp(-d * 3.5) * scene.open;
        ground += mix(spill, scene.light, speck) * spark * (0.06 + 0.9 * lit * dune) * scene.open;
        ground += scene.light * exp(-max(d, 0.0) * 190.0) * lit * 0.5 * scene.open;
        col = mix(col, ground, ease(-0.0012, 0.0012, d));
    }

    // Someone, watching
    float tall = size * 0.62;
    float2 who = (p - float2(centre.x - size * 0.9, horizon - tall * 0.07)) / tall;
    float soft = scene.pixel / scene.size.y / tall;
    float shadow = exp(-abs(who.x + who.y * 0.25) * 9.0) * ease(0.02, -0.02, who.y) * exp(min(who.y, 0.0) * 1.6);
    col *= 1.0 - 0.6 * shadow;
    col = mix(col, scene.ink * 0.25, ease(soft, -soft, person(who)));

    col *= 1.0 - 0.62 * behindText(scene, p);
    return finish(scene, col, p, grain, 0.5 * (horizon + 0.5));
}
