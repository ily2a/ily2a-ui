#include "Ily2aScene.h"

// A glass door on a night horizon, cut at its top corner, with a small square
// floating in the gap. Light comes out of it, splits, and runs over dark,
// glittering ground towards you.

namespace {

// The door's outline with the logo's notch. x: the slab, y: the square.
float2 slab(float2 q, float2 b, float lift) {
    float s = b.x * 0.30;
    float gap = b.x * 0.085;
    float2 corner = b - s;
    float body = box(q, b, b.x * 0.05);
    body = max(body, -box(q - corner - gap, float2(s + gap * 2.0), b.x * 0.06));
    return float2(body, box(q - corner - float2(0.35, 1.0) * lift * s, float2(s), b.x * 0.09));
}

} // namespace

[[ stitchable ]] half4 doorScene(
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
    float doorH = scene.place.y;
    float horizon = scene.place.z;
    float sweep = scene.place.w;    // how far left the light runs
    float2 b = float2(doorH * 0.31, doorH * 0.5);
    float doorX = scene.place.x;
    float grain = hash(frag + fract(scene.time) * 61.0);

    // Sky
    float up = max(p.y - horizon, 0.0);
    float3 col = mix(scene.ink * 0.55, scene.deep * 0.95, exp(-up * 3.6));
    col += mix(scene.shade, scene.violet, 0.45) * 0.36 * exp(-up * 8.0) * (0.55 + 0.45 * exp(-abs(p.x - doorX) * 1.6));
    float2 sky = p;
    if (p.y > horizon) col += stars(scene, sky, 34.0, 0.34) + stars(scene, sky + 4.7, 13.0, 0.16) * 1.5;

    // A shooting star, once in a while
    float turn = scene.time / 6.5;
    float seed = floor(turn);
    float fall = fract(turn) * 8.0;
    if (fall < 1.0 && p.y > horizon) {
        float2 way = normalize(float2(-1.0, -0.36 - 0.2 * hash(float2(seed, 2.0))));
        float2 from = float2(mix(-0.1, 0.8, hash(float2(seed, 5.0))), 0.30 + 0.18 * hash(float2(seed, 9.0)));
        float2 m = p - from - way * fall * 0.75;
        float behind = dot(m, -way);
        float across = abs(dot(m, float2(-way.y, way.x)));
        col += scene.light * exp(-across * 900.0) * exp(-max(behind, 0.0) * 11.0) * step(0.0, behind) * sin(fall * 3.14159) * 0.9;
    }

    // A thin band of split light, high in the sky
    float arc = p.y - (0.40 - 0.16 * p.x + 0.05 * sin(p.x * 2.6 + scene.time * 0.22));
    if (abs(arc) < 0.22) {
        float veil = fbm(float2(p.x * 1.6 - scene.time * 0.085, arc * 9.0 + scene.time * 0.05));
        float band = exp(-pow(arc / (0.035 + 0.07 * veil), 2.0)) * ease(0.15, 0.75, veil);
        float3 sheen = mix(scene.violet, scene.light, ease(0.35, 0.8, veil) * 0.55);
        sheen = mix(sheen, scene.cool, ease(0.0, 0.07, arc) * 0.55);
        col += sheen * band * 0.34 * scene.open;
    }

    // Far ridge
    float land = step(p.y, horizon);
    if (abs(p.y - horizon) < 0.05) {
        float ridge = horizon + 0.004 + 0.030 * pow(fbm(float2(p.x * 2.3 + 8.0, 1.0)), 2.0);
        land = ease(0.0015, -0.0015, p.y - ridge);
    }
    col = mix(col, scene.ink * 0.5, land);

    // Ground and the light running over it
    float foot = horizon - 0.018;
    // Measured so a short strip of ground, like a phone's, holds the whole run
    float d = (foot - p.y) * 0.3 / (horizon + 0.5);
    if (d > 0.0) {
        float depth = 1.0 / (d + 0.035);
        float reach = ease(0.0, 0.42, d);
        float bend = sin(depth * 0.36 - 1.1 + 0.55 * sin(scene.time * 0.42)) * (0.015 + d * 0.42)
                            + sin(d * 17.0 - scene.time * 1.15) * d * 0.11;
        float cx = doorX - sweep * reach * reach * 1.15 - sweep * d * 0.55 + bend;
        float wide = b.x * 0.60 + d * 1.15;
        float u = (p.x - cx) / wide;
        float flow = depth * 0.55 + scene.time * 0.75;
        float warp = 0.5;
        float ripple = 0.0;
        float body = 0.0;
        if (abs(u) < 2.1) {
            warp = fbm(float2(u * 1.7, flow * 0.8));
            ripple = fbm(float2(u * 9.0 + warp * 2.0, flow * 0.5));
            body = exp(-pow(abs(u + (warp - 0.5) * 0.7), 2.0) * 2.4);
        }
        float fade = exp(-d * 1.1) * ease(0.0, 0.1, scene.open * 0.62 - d);
        float light = body * (0.45 + 1.15 * ripple * ripple) * fade;
        float beat = fract(scene.time * 0.21);
        float front = beat * beat * 0.46;
        light *= 1.0 + 1.5 * exp(-pow((d - front) / (0.012 + front * 0.16), 2.0)) * (1.0 - beat);
        float3 tint = prism(scene, u * 0.62 + warp * 0.85 + 0.02 - scene.time * 0.05, 0.05 + 0.05 * abs(u));
        tint = mix(tint, scene.violet * 1.15, ease(0.25, 1.25, abs(u + (warp - 0.5) * 0.7)) * 0.8);

        // Glitter: fine near the light, sparse everywhere
        float2 cell = floor(frag / (scene.pixel * 1.25));
        float speck = hash(cell);
        float blink = 0.5 + 0.5 * sin(scene.time * (1.2 + speck * 3.0) + hash(cell + 5.0) * 40.0);
        float dune = fbm(float2(p.x * depth * 0.22 + 3.0, depth * 0.7));
        float spill = exp(-u * u * 0.55) * fade;
        float spark = ease(0.972, 1.0, speck) * blink;

        float3 ground = scene.ink * (0.42 + 0.35 * dune) + scene.deep * 0.16 * dune;
        ground += mix(scene.shade, scene.violet, 0.6) * spill * 0.20;
        ground += tint * light * (1.0 + 0.28 * grain);
        ground += mix(scene.brand, scene.light, speck) * spark * (0.10 + 0.34 * dune * dune + 0.85 * spill);
        float stand = exp(-pow((p.x - doorX) / (b.x * 0.95), 2.0)) * exp(-d * 15.0);
        if (stand > 0.01) ground += mix(scene.violet, scene.brand, 0.4) * stand * (0.35 + 0.5 * fbm(float2(p.x * 8.0, d * 160.0))) * scene.open;
        col = mix(col, ground, ease(0.0, 0.004, d));
    }

    // The door. It turns a little away from you, and slips in scanlines.
    float2 q = p - float2(doorX, foot + b.y);
    q.y -= q.x * 0.10 * (q.y / b.y * 0.5 + 0.5);
    float tick = floor(scene.time * 9.0);
    float burst = step(0.86, hash(float2(floor(scene.time * 0.9), 4.0)));
    float row = floor((q.y + 1.0) * 70.0);
    float slip = (hash(float2(row, tick)) - 0.5) * step(0.80, hash(float2(row * 0.37, tick + 9.0))) * burst * doorH / 0.42;

    float2 shape = slab(q + float2(slip * 0.02, 0.0), b, 0.16 + 0.16 * sin(scene.time * 1.1));
    float body = shape.x;
    float square = shape.y;
    float2 holeHalf = float2(b.x * 0.50, b.y * 0.70);
    float hole = box(q - float2(-b.x * 0.02, -b.y + holeHalf.y - 0.02), holeHalf + float2(0.0, 0.02), 0.001);
    float frame = max(body, -hole);
    float aa = 1.2 * scene.pixel / scene.size.y;
    float above = ease(-aa, aa, p.y - foot);

    // Its glow on the air, then the smear along the horizon
    float halo = exp(-max(min(body, square), 0.0) * 17.0);
    col += mix(scene.violet, scene.brand, 0.45) * halo * 0.26 * scene.open * mix(0.25, 1.0, above);
    float line = exp(-abs(p.y - foot) * 210.0) * exp(-abs(p.x - doorX) * 3.4);
    col += scene.light * line * 0.75 * scene.open;

    // Glass: bands of split light, with dark between them
    float inFrame = ease(aa, -aa, frame) * above;
    if (inFrame > 0.0) {
        float sheet = fbm(q * float2(5.0, 3.2) / doorH * 0.55 + float2(0.0, scene.time * 0.09));
        float tilt = dot(q, float2(0.62, 1.0)) / doorH;
        float3 glass = prism(scene, tilt * 1.05 + sheet * 0.75 - scene.time * 0.085, 0.06);
        glass *= 0.30 + 0.95 * ease(0.25, 0.8, fbm(float2(tilt * 2.6 - scene.time * 0.14, sheet * 2.0)));
        glass += scene.light * 0.10 * exp(-(q.y + b.y) * 9.0);
        col = mix(col, glass, inFrame * 0.92);
    }

    // Through it, another sky: pale at the foot, where the light comes from
    float inHole = ease(aa, -aa, hole) * above;
    if (inHole > 0.0) {
        float rise = clamp((q.y + b.y) / (holeHalf.y * 2.0), 0.0, 1.0);
        float3 beyond = mix(scene.light * 1.08, scene.brand, ease(0.0, 0.34, rise));
        beyond = mix(beyond, scene.violet, ease(0.22, 0.62, rise));
        beyond = mix(beyond, mix(scene.deep, scene.violet, 0.25), ease(0.55, 1.05, rise));
        beyond += stars(scene, q * 1.0 + 9.1, 60.0, 0.4) * ease(0.45, 0.9, rise) * 1.4;
        beyond = mix(scene.deep, beyond, scene.open);
        col = mix(col, beyond, inHole);
    }

    // The square
    float3 chip = prism(scene, dot(q, float2(2.4, 1.8)) / doorH + 0.35 + scene.time * 0.11, 0.05) * 1.15;
    col = mix(col, chip, ease(aa, -aa, square) * above);
    col += scene.brand * exp(-max(square, 0.0) * 60.0) * 0.16 * scene.open * above;

    // Lit edges
    float edge = exp(-abs(frame) * 1100.0) + 0.8 * exp(-abs(square) * 1100.0);
    col += scene.light * edge * 0.75 * above * mix(0.4, 1.0, scene.open);

    if (above > 0.0 && abs(q.x) < b.x * 2.4 && abs(q.y) < b.y * 1.6) {
        // Ghosts of the frame, broken into scanlines
        float2 gq = q + float2(slip * 0.16, 0.0);
        for (int i = 1; i < 4; i++) {
            float n = fract(float(i) / 3.0 + scene.time * 0.11) * 3.4;
            float2 shift = float2(n * 0.010 + 0.004 * sin(scene.time * 0.3 + n), n * 0.006);
            float g = slab(gq - shift, b * (1.0 + n * 0.11), 0.0).x;
            float gate = ease(0.42, 0.72, noise(float2(gq.y * 46.0 + n * 13.0, scene.time * 0.35 + n * 3.0)));
            float side = 0.35 + 0.65 * noise(float2(gq.x * 22.0 + n * 5.0, scene.time * 0.2));
            col += mix(scene.brand, scene.cool, n / 3.0) * exp(-abs(g) * 1000.0) * gate * side * 1.15 * sin(n / 3.4 * 3.14159) * above * scene.open;
        }

        // Data: short rows of marks beside the door
        float2 mq = gq - float2(b.x * 1.36, 0.0);
        float2 unit = float2(0.0042, 0.0115);
        float2 mid = floor(mq / unit);
        mid.y -= floor(scene.time * 2.6);
        float block = floor(mid.y / 5.0);
        float length_ = 5.0 + floor(hash(float2(mid.y, 2.0)) * 11.0);
        float shown = step(0.0, mid.x) * step(mid.x, length_) * step(abs(mq.y), b.y * 0.86)
                                * step(0.5, hash(float2(block, 8.0))) * step(0.5, wrap(mid.y, 5.0));
        float2 mf = fract(mq / unit);
        float glyph = step(0.34, hash(mid + floor(scene.time * 0.7 + hash(mid) * 6.0) * 0.13))
                                * step(0.12, mf.x) * step(mf.x, 0.80) * step(0.30, mf.y) * step(mf.y, 0.72);
        col += scene.cool * glyph * shown * 0.42 * scene.open * above;
    }

    return finish(scene, col, p, grain, 0.43 * (horizon + 0.5));
}
