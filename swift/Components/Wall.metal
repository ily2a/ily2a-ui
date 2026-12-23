#include "Ily2aScene.h"

// A curved wall of old screens in the dark, each playing its own sky, over a
// wet floor. They rest behind the words.

namespace {

struct Screen { float2 id; float2 at; float2 size; };

// Big cells, some of them split in four
Screen find(float2 g) {
    float2 id = floor(g);
    float2 f = fract(g);
    float scale = 1.0;
    if (hash(id + 2.0) > 0.36) {
        f *= 2.0;
        id = id * 2.0 + floor(f) + 400.0;
        f = fract(f);
        scale = 0.5;
    }
    float2 nudge = (float2(hash(id + 1.0), hash(id + 6.0)) - 0.5) * 0.14;
    float2 size = float2(0.30 + 0.07 * hash(id + 8.0), 0.29 + 0.06 * hash(id + 9.0));
    return Screen{id, (f - 0.5 - nudge) * scale, size * scale};
}

// What a screen plays. u: -1 to 1 across its glass
float3 show(Scene scene, float2 id, float2 u) {
    // Each changes channel on its own clock, through a burst of static
    float clock = scene.time * 0.16 + hash(id + 3.0) * 9.0;
    float channel = floor(clock);
    float kind = floor(hash(id + channel * 1.7) * 6.0);
    float seed = hash(id + channel) * 30.0;
    float2 q = u * 0.5 + 0.5;
    float3 c;
    if (kind < 2.0) {
        // A sky
        c = mix(scene.light, scene.brand, ease(0.05, 0.4, q.y));
        c = mix(c, scene.violet, ease(0.3, 1.0, q.y) * (0.5 + 0.5 * hash(id + 5.0)));
        float cloud = ease(0.45, 0.75, fbm(float2(q.x * 2.4 + scene.time * 0.10, q.y * 4.5) + seed));
        c = mix(c, scene.light, cloud * 0.85);
        c = mix(c, scene.ink * 0.6, ease(0.02, -0.02, q.y - 0.16 - 0.10 * noise(float2(q.x * 3.0 + seed, 1.0))));
    } else if (kind < 3.0) {
        // Test bars
        float bar = floor(q.x * 7.0) / 7.0;
        c = mix(ramp(scene, bar + 0.04), ramp(scene, bar + 0.5) * 0.5, step(q.y, 0.24));
    } else if (kind < 4.0) {
        // Split light, flowing
        float f = fbm(q * 1.8 + seed + float2(scene.time * 0.12, 0.0));
        c = prism(scene, q.x * 0.5 + q.y * 0.6 + f * 1.3 - scene.time * 0.12, 0.08) * (0.45 + 0.8 * f);
    } else if (kind < 5.0) {
        // A moon over water
        float m = length(u - float2(0.0, 0.3));
        c = mix(scene.shade * 0.8, scene.ink, q.y);
        c += scene.light * (ease(0.20, 0.17, m) + 0.22 * exp(-m * 3.0));
        c += scene.light * step(q.y, 0.3) * exp(-u.x * u.x * 14.0) * step(0.5, noise(float2(q.x * 12.0, q.y * 40.0 - scene.time * 2.0))) * 0.8;
    } else {
        // The logo's block and its square
        c = mix(scene.deep, scene.violet * 0.7, q.y);
        float s = box(u - float2(-0.06, -0.06), float2(0.40, 0.46), 0.06);
        s = max(s, -box(u - float2(0.34, 0.40), float2(0.28, 0.28), 0.06));
        float chip = box(u - float2(0.27, 0.36 + 0.05 * sin(scene.time * 1.6 + seed)), float2(0.13), 0.04);
        c = mix(c, prism(scene, u.x * 0.4 + u.y * 0.5 + scene.time * 0.15, 0.07) * 1.1, ease(0.03, -0.03, min(s, chip)));
    }
    float snow = ease(0.35, 0.0, fract(clock) / 0.16);
    c = mix(c, mix(scene.shade, scene.light, hash(floor(u * 46.0) + floor(scene.time * 24.0))), snow * 0.8);
    // Scanlines, a slow roll, and the glass's dark corners
    c *= 0.86 + 0.14 * sin(u.y * 90.0);
    c *= 1.0 + 0.28 * exp(-pow((fract(q.y - scene.time * 0.13 - seed) - 0.5) * 9.0, 2.0));
    return c * (1.0 - 0.45 * pow(max(abs(u.x), abs(u.y)), 5.0));
}

float3 wall(Scene scene, float2 p) {
    // You stand in the middle of a round room
    float3 ray = normalize(float3(p.x * 1.15, p.y - scene.place.y, 1.0));
    float a = atan2(ray.x, ray.z) + scene.time * 0.006;
    float2 g = float2(a * 1.12, ray.y / length(ray.xz) * 1.30) * scene.place.z + float2(20.5, 10.1);
    Screen s = find(g);
    float edge = box(s.at, s.size, 0.035);
    float px = scene.place.z * 1.3 * scene.pixel / scene.size.y;

    float mood = 0.50 + 0.50 * sin(scene.time * (0.25 + 0.3 * hash(s.id)) + hash(s.id + 12.0) * TAU);
    float start = hash(s.id + 31.0) * 0.8;
    float on = step(0.16, hash(s.id + 21.0)) * ease(start, start + 0.2, scene.open);
    float power = on * (0.40 + 0.45 * mood);
    power *= 1.0 - 0.90 * behindText(scene, p);

    // The racks between: lamps, panel lines, a cable here and there
    float3 col = scene.ink * 0.30;
    float2 rack = g * 15.0;
    float2 id = floor(rack);
    float lamp = ease(0.17, 0.05, length(fract(rack) - 0.5)) * step(0.80, hash(id));
    float lit = step(0.35, hash(id + floor(scene.time * (0.5 + 1.6 * hash(id + 2.0)))));
    col += mix(scene.violet, scene.light, hash(id + 4.0)) * lamp * lit * 0.55;
    float plate = step(0.55, hash(floor(rack * float2(0.25, 0.5)) + 9.0));
    col += scene.shade * 0.10 * plate * step(0.42, abs(fract(rack.y * 0.5) - 0.5));
    float cable = abs(fract(g.y * 0.5 + 0.16 * sin(g.x * 1.9 + 1.0) + 0.05 * sin(g.x * 5.0)) - 0.5);
    col += scene.brand * 0.10 * ease(px * 1.4, 0.0, cable);

    // The set round each screen, then its picture
    float shell = box(s.at, s.size + 0.028, 0.05);
    col = mix(col, scene.ink * 0.9 + scene.shade * 0.12 * (0.5 + s.at.y * 2.0), ease(px, -px, shell));
    col += scene.brand * 0.22 * ease(px * 1.6, 0.0, abs(shell));
    float glass = ease(px, -px, edge);
    if (glass > 0.0) col = mix(col, show(scene, s.id, s.at / s.size) * power * 1.18 + scene.deep * 0.22, glass);
    float3 average = mix(scene.violet, scene.brand, 0.35 + 0.4 * hash(s.id + 14.0));
    return col + average * exp(-max(edge, 0.0) * 13.0) * power * 0.34 * (1.0 - glass);
}

} // namespace

[[ stitchable ]] half4 wallScene(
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
    // The floor keeps a long, broken copy of the wall. One call for both: Windows
    // copies a function wherever it's called, and this one is slow to compile.
    float d = horizon - p.y;
    float2 at = p;
    if (d >= 0.0) {
        float shake = (noise(float2(p.x * 26.0, d * 210.0 - scene.time * 0.6)) - 0.5) * (0.010 + d * 0.16);
        at = float2(p.x + shake, horizon + d * 1.5 + abs(shake) + 0.06);
    }
    float3 col = wall(scene, at);
    if (d < 0.0) {
        col *= 0.35 + 0.65 * ease(0.0, 0.10, -d);
    } else {
        col = scene.ink * 0.30 + col * 0.42 * exp(-d * 5.5);
        col += mix(scene.violet, scene.brand, 0.4) * 0.10 * exp(-d * 14.0);
    }

    // Someone in front of it all
    float tall = 0.17;
    float2 who = (p - float2(scene.place.x, horizon - 0.028)) / tall;
    float soft = scene.pixel / scene.size.y / tall;
    float figure = person(who);
    float mirror = person(float2(who.x + 0.05 * sin(who.y * 30.0 + scene.time), -who.y));
    col *= 1.0 - 0.7 * ease(0.05, -0.05, mirror) * step(who.y, 0.0);
    col = mix(col, scene.ink * 0.12, ease(soft, -soft, figure));
    col += scene.brand * 0.35 * ease(soft * 2.0, 0.0, abs(figure)) * step(0.37, who.y);

    return finish(scene, col, p, grain, 0.10);
}
