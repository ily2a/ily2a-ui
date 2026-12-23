#include "Ily2aScene.h"

// A river of data crosses the night sky in perfect lines, folds straight down,
// and breaks into liquid where it meets the ground.

namespace {

constant float FAR = 6.0;    // where it falls
constant float TOP = 2.55;   // how high it runs, over the eye
constant float LOW = 0.50;   // the ground, under the eye
constant float BEND = 0.85;  // the fold's radius, above
constant float FOOT = 0.40;  // and below
constant float WIDE = 0.92;  // half its width

// Where a ray meets it. x: across (edges at -1 and 1), y: along, z: depth,
// w: 0 in the sky, 1 in the fall, 2 on the ground
float4 meet(Scene scene, float2 ray) {
    float up = step(0.0, ray.y);
    float h = mix(LOW, TOP, up);
    float bend = mix(FOOT, BEND, up);
    float y = abs(ray.y);
    float z = h / max(y, 0.0001);
    float along;
    float part = 1.0;
    if (z < FAR - bend) {
        along = (FAR - bend - z) + bend * 1.5708;
        part = up > 0.5 ? 0.0 : 2.0;
    } else if (y * FAR < h - bend) {
        z = FAR;
        along = -(h - bend - y * FAR);
    } else {
        // Round the corner: the far side of a quarter circle
        float2 c = float2(FAR - bend, h - bend);
        float qa = 1.0 + y * y;
        float qb = c.x + y * c.y;
        float qc = dot(c, c) - bend * bend;
        z = (qb + sqrt(max(qb * qb - qa * qc, 0.0))) / qa;
        along = bend * atan2(y * z - c.y, max(z - c.x, 0.0001));
    }
    float out1 = max(FAR - z, 0.0);
    float mid;
    float span = WIDE;
    if (up > 0.5) {
        mid = -1.28 * pow(out1, 1.45);
    } else {
        // On the ground it wanders, and spreads
        mid = -0.085 * pow(out1, 2.0) + 0.34 * sin(out1 * 1.5 + 0.4 * sin(scene.time * 0.17)) * ease(0.0, 1.2, out1);
        span *= 1.0 + 0.10 * out1;
    }
    // One measure for the whole length: grows from the sky down to the ground
    along = up > 0.5 ? -along : (TOP - BEND) + (LOW - FOOT) + along;
    return float4((ray.x * z - mid) / span, along, z, part);
}

// The light itself
float3 stream(Scene scene, float4 m, float px, float calm) {
    float u = m.x;
    float s = m.y;
    float wet = ease(2.2, 4.6, s);
    // Straight as a ruler above; below, it runs like water
    float2 liquid = float2(noise(float2(s * 1.4 - scene.time * 0.55, u * 1.6)), noise(float2(s * 3.1 - scene.time * 0.9, u * 3.0 + 9.0))) - 0.5;
    u += wet * (liquid.x * 0.95 + liquid.y * 0.34);
    float edge = abs(u);
    // Frayed sides, finer in the sky
    float fray = (noise(float2(u * 3.0 + s * 0.9, s * 13.0 - scene.time * 0.7)) - 0.5) * 0.20 * (1.0 - wet);
    float body = ease(1.02, 0.70, edge + fray);

    // Bundles of lines, thick to hair-thin
    float far = px * m.z / WIDE;
    float l1 = noise(float2(u * 5.0, 1.0 + scene.time * 0.06));
    float l2 = noise(float2(u * 19.0, 4.0 - scene.time * 0.05));
    float l3 = noise(float2(u * 74.0, 8.0));
    float fine = mix(l3, 0.5, ease(0.004, 0.016, far));
    float lines = (0.20 + 1.15 * l1 * l1) * (0.35 + 1.0 * l2) * (0.45 + 0.95 * fine);

    // Packets racing down each line
    float lane = floor(u * 34.0);
    float g = fract(u * 34.0) - 0.5;
    float h = hash(float2(lane, 3.0));
    float run = s * (0.55 + 0.5 * h) - scene.time * (0.9 + 1.6 * h);
    float slot = floor(run);
    float f = fract(run);
    float long1 = 0.10 + 0.45 * hash(float2(slot, lane));
    float packet = step(0.52, hash(float2(lane, slot + 11.0))) * ease(0.0, 0.03, f) * ease(long1, long1 - 0.06, f) * ease(0.46, 0.24, abs(g));
    packet *= 1.0 - 0.75 * wet;

    // It builds, and drops: a slow swell travelling the whole way down
    float swell = 0.72 + 0.60 * pow(0.5 + 0.5 * sin(s * 0.75 - scene.time * 0.95), 3.0);
    float3 tint = prism(scene, 0.10 + u * 0.46 + l1 * 0.30 + wet * liquid.x * 0.9 - scene.time * 0.025, 0.055);
    tint = mix(tint, mix(scene.violet, scene.brand, l1), 0.22);
    tint = mix(tint, tint * tint * 1.4, 0.30);
    float3 c = tint * lines * 1.75;
    c = mix(c, scene.light * 1.15, ease(0.62, 1.10, lines) * 0.62);
    c += mix(scene.brand, scene.light, 0.7) * packet * 0.85;
    // On the ground a perfect grid still shows through the water
    float2 grid = abs(fract(float2(m.x * 9.0, s * 4.5 - scene.time * 0.25)) - 0.5);
    float2 thin = float2(0.030) + far * float2(9.0, 22.0);
    float net = max(ease(0.5 - thin.x, 0.5, grid.x), ease(0.5 - thin.y, 0.5, grid.y));
    c += scene.cool * net * ease(3.0, 3.8, s) * 0.36 * ease(0.05, 0.02, far);
    c *= body * swell;
    // Light spilling off its sides
    float spill = exp(-max(edge - 0.78, 0.0) * 3.4) * (1.0 - body);
    c += mix(scene.violet, tint, 0.35) * spill * 0.30 * swell * calm;
    return c;
}

} // namespace

[[ stitchable ]] half4 foldScene(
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
    float px = scene.pixel / scene.size.y / scene.place.z;

    float2 ray = (p - scene.place.xy) / scene.place.z;

    // Night, with the last of the dusk along the ground
    float up = max(ray.y, 0.0);
    float3 col = mix(scene.ink * 0.35, mix(scene.deep, scene.violet, 0.30), exp(-up * 5.2) * 0.85);
    col += mix(scene.violet, scene.brand, 0.30) * 0.42 * exp(-up * 15.0) * (0.55 + 0.45 * exp(-ray.x * ray.x * 2.5));
    bool ground = ray.y < 0.0;
    float4 m = meet(scene, ray);

    if (!ground) {
        col += stars(scene, p, 36.0, 0.34) + stars(scene, p + 4.7, 13.0, 0.15) * 1.5;
        // One star that stays, however bright the rest gets
        float2 o = ray - float2(0.125, 0.60);
        float r = length(o);
        float flare = exp(-abs(o.x) * 210.0) * exp(-abs(o.y) * 17.0) + exp(-abs(o.y) * 210.0) * exp(-abs(o.x) * 24.0);
        col += scene.light * (ease(0.0085, 0.004, r) * 1.3 + 0.0022 / (r * r * 26.0 + 0.004) * 0.35 + flare * 0.55);
        col += scene.brand * exp(-r * 13.0) * 0.16;
        // Far hills
        float ridge = 0.016 + 0.052 * fbm(float2(ray.x * 2.1 + 5.0, 2.0)) * ease(0.06, 0.55, abs(ray.x)) + 0.006 * noise(float2(ray.x * 34.0, 1.0));
        float hill = ease(px, -px, ray.y - ridge);
        float3 rock = scene.ink * 0.35 + mix(scene.violet, scene.brand, 0.4) * 0.30 * ease(0.012, 0.0, abs(ray.y - ridge)) * exp(-abs(ray.x) * 1.9);
        col = mix(col, rock, hill);
    } else {
        // Black sand, every grain a spark where the light reaches it
        float z = LOW / max(-ray.y, 0.001);
        float2 at = float2(ray.x * z, z);
        float dune = fbm(at * float2(0.9, 1.5) + 3.0);
        float reach = exp(-max(abs(m.x) - 0.8, 0.0) * 1.15);
        col = scene.ink * (0.30 + 0.35 * dune) + mix(scene.deep, scene.violet, 0.45) * 0.34 * reach * dune * 1.6;
        float2 cell = floor(frag / (scene.pixel * 1.25));
        float speck = hash(cell);
        float blink = 0.5 + 0.5 * sin(scene.time * (1.0 + speck * 3.0) + hash(cell + 5.0) * 40.0);
        float spark = ease(0.90, 1.0, speck) * (0.25 + 0.75 * blink) * ease(0.30, 0.70, dune);
        col += prism(scene, hash(cell + 9.0) * 0.6, 0.10) * spark * (0.10 + 1.25 * reach) * scene.open;
        // The sky's river, dim in the wet sand
        float ripple = (noise(float2(at.x * 5.0, at.y * 11.0 + scene.time * 0.3)) - 0.5) * 0.05;
        float4 above = meet(scene, float2(ray.x + ripple, -ray.y * 1.35 + abs(ripple)));
        col += stream(scene, above, px, 0.4) * 0.11 * (0.5 + dune) * scene.open;
    }

    // It draws itself in, from the sky to your feet
    float drawn = ease(0.0, 1.4, scene.open * 11.0 - 4.2 - m.y);
    col += stream(scene, m, px, 1.0) * drawn;
    // Where it lands, and the air it lights
    float2 foot = ray - float2(0.0, -LOW / FAR);
    float landed = ease(0.55, 1.0, scene.open);
    col += mix(scene.brand, scene.light, 0.6) * exp(-abs(foot.y) * 60.0) * exp(-abs(foot.x) * 8.5) * 0.55 * landed;
    col += mix(scene.violet, scene.brand, 0.35) * exp(-length(foot * float2(1.0, 1.5)) * 5.0) * 0.42 * landed;
    // Spray
    float2 mist = float2(ray.x * 26.0, (ray.y - scene.time * 0.05) * 26.0);
    float drop = ease(0.16, 0.0, length(fract(mist) - 0.5 - (float2(hash(floor(mist)), hash(floor(mist) + 3.0)) - 0.5) * 0.6)) * step(0.72, hash(floor(mist) + 7.0));
    col += scene.light * drop * exp(-length(foot * float2(1.3, 2.4) - float2(0.0, 0.08)) * 8.0) * 0.9 * landed;

    col *= 1.0 - 0.72 * behindText(scene, p);
    // Film: the highlights roll off instead of clipping
    col = col / (1.0 + max(max(col.r, max(col.g, col.b)) - 0.75, 0.0) * 0.55);
    return finish(scene, col, p, grain, 0.13);
}
