#include "Ily2aScene.h"

// A head made of night sky, facing the words. From the eyes up its signal
// breaks into waves of split light, and now and then it locks and the face
// comes back.

namespace {

float2 edges(device const float *outline, float v) {
    float t = clamp(v / 1.95, 0.0, 1.0) * 127.0;
    int i = int(min(floor(t), 126.0));
    return mix(float2(outline[i * 2], outline[i * 2 + 1]), float2(outline[i * 2 + 2], outline[i * 2 + 3]), t - float(i));
}

// How far the row at v slips sideways: a travelling zigzag with a wandering reach
float slip(Scene scene, float v) {
    float zone = ease(-0.06, 0.10, v) * ease(0.69, 0.50, v);
    float w = v * 40.0 - scene.time * 1.5;
    float zig = asin(sin(w) * 0.97) / 1.4;
    float reach = 0.30 + 1.15 * noise(float2(v * 7.0 - scene.time * 0.35, 2.0));
    return (zig + 0.22 * sin(v * 95.0 + scene.time * 3.2)) * reach * zone;
}

// A tilted ring of split light round the head; w: whether this part passes in front
float4 halo(Scene scene, float2 q, float tilt, float squash, float radius, float seed) {
    q = turn(tilt) * q;
    float2 e = float2(q.x, q.y * squash);
    float a = atan2(e.y, e.x);
    float off = abs(length(e) - radius);
    float beads = 0.45 + 0.55 * sin(a * 9.0 + seed + scene.time * 1.3);
    float fade = 0.25 + 0.75 * pow(0.5 + 0.5 * sin(a + scene.time * 0.7 + seed), 2.0);
    float glow = exp(-off * 46.0) * 0.55 + exp(-off * 190.0);
    return float4(prism(scene, a / TAU * 2.0 + seed + scene.time * 0.12, 0.12) * glow * fade * (0.5 + 0.8 * beads), step(q.y, 0.0));
}

} // namespace

[[ stitchable ]] half4 signalScene(
    float2 position, half4 colour,
    float2 viewSize, float2 density, float seconds, float opened, float4 words, float4 stage,
    half4 c1, half4 c2, half4 c3, half4 c4, half4 c5, half4 c6, half4 c7, device const float *outline, int count
) {
    Scene scene = {
        viewSize * density.x, density.y, seconds, opened, words, stage,
        float3(c1.rgb), float3(c2.rgb), float3(c3.rgb), float3(c4.rgb), float3(c5.rgb), float3(c6.rgb), float3(c7.rgb),
    };
    float2 frag = float2(position.x, viewSize.y - position.y) * density.x;
    float2 p = (frag - 0.5 * scene.size) / scene.size.y;
    float grain = hash(frag + fract(scene.time) * 61.0);
    float size = scene.place.z;

    // The head's own space: x across, v down from the crown
    float2 q = (p - scene.place.xy) / size;
    q.y -= 0.012 * sin(scene.time * 0.8);
    float v = -q.y;

    // Broken most of the time; it locks for a moment every so often
    float lock = ease(0.72, 0.95, sin(scene.time * 0.52 - 0.9));
    float broken = scene.open * (1.0 - 0.93 * lock);

    // Sky: black above, dusk below
    float low = ease(0.42, -0.5, p.y);
    float3 col = mix(scene.ink * 0.5, scene.deep, low * 0.9);
    col += scene.violet * 0.30 * low * low * (0.6 + 0.4 * noise(p * 1.4 + scene.time * 0.03));
    col += mix(scene.violet, scene.brand, 0.4) * 0.20 * exp(-length(q - float2(0.05, -0.45)) * 1.5);
    float2 sky = p;
    col += stars(scene, sky, 34.0, 0.34) + stars(scene, sky + 4.7, 13.0, 0.16) * 1.5;

    float2 eyes = q - float2(0.03, -0.36);
    float4 ringA = halo(scene, eyes, -0.16 + 0.05 * sin(scene.time * 0.4), 4.6, 0.82, 0.0);
    float4 ringB = halo(scene, eyes + float2(0.0, 0.13), 0.12 + 0.05 * sin(scene.time * 0.33 + 2.0), 6.4, 0.66, 2.4);
    float4 ringC = halo(scene, eyes - float2(0.0, 0.17), 0.07 + 0.04 * sin(scene.time * 0.5 + 4.0), 7.5, 0.58, 4.1);
    float shown = scene.open * 0.75;
    col += (ringA.rgb * (1.0 - ringA.w) + ringB.rgb * (1.0 - ringB.w) + ringC.rgb * (1.0 - ringC.w)) * shown;

    if (v > -0.08 && abs(q.x) < 1.6) {
        float full = slip(scene, v);
        float s = full * broken * 0.40;
        float x = q.x - s;
        float2 e = edges(outline, v);
        float inner = min(x - e.x, e.y - x);
        float wild = clamp(abs(full) * 1.2, 0.0, 1.0) * broken;
        float torn = ease(0.70, 0.48, v) * broken;
        // Torn rows end in a smear, whole ones in a clean edge
        float soft = scene.pixel / scene.size.y / size * 1.3 + torn * (0.012 + 0.10 * wild);
        float cover = ease(-soft, soft, inner) * ease(-0.004, 0.012, v);

        // Night inside, with a little form: light wraps from the face side
        float across = clamp((x - e.x) / max(e.y - e.x, 0.01), 0.0, 1.0);
        float3 body = mix(scene.ink * 0.55, scene.deep * 0.55, ease(0.2, 1.6, v));
        float wrap = ease(0.55, 0.02, across) * (0.35 + 0.65 * fbm(float2(x * 3.0 + 2.0, v * 3.0 - scene.time * 0.05)));
        body += mix(scene.violet, scene.brand, 0.35) * wrap * 0.42;
        body += scene.cool * ease(0.72, 1.0, across) * 0.10;
        body += stars(scene, float2(x, v) * size + 2.0, 46.0, 0.5) * 1.2;

        // Dust of light, thick along the edge
        float2 cell = floor(frag / (scene.pixel * 1.2));
        float speck = hash(cell);
        float blink = 0.5 + 0.5 * sin(scene.time * (1.2 + speck * 3.0) + hash(cell + 5.0) * 40.0);
        float rim = exp(-max(inner, 0.0) * 26.0);
        body += scene.light * step(0.985 - 0.40 * rim, speck) * (0.15 + 0.85 * blink) * (0.16 + 0.85 * rim);
        body += mix(scene.brand, scene.light, 0.5) * exp(-max(inner, 0.0) * 120.0) * 0.5;

        // The torn signal: the same waves, as ribbons of split light
        // bands that follow each zigzag, every one its own colour, running sideways
        float lane = v * 15.0 + s * 3.4 + 0.5 * sin(x * 3.0 + scene.time * 0.7);
        float row = floor(lane);
        float f = fract(lane);
        float flow = mix(noise(float2(x * 2.2 - scene.time * 0.9, row * 3.7)), noise(float2(x * 2.2 - scene.time * 0.9, row * 3.7 + 3.7)), ease(0.55, 1.0, f));
        float3 wave = prism(scene, lane * 0.17 + flow * 0.55 - scene.time * 0.07, 0.10);
        wave *= 0.10 + 1.7 * ease(0.22, 0.85, flow);
        float strand = 0.5 + 0.5 * sin(lane * 25.0);
        wave *= (0.60 + 0.55 * strand) * (0.45 + 0.75 * ease(0.0, 0.35, f));
        wave += scene.light * ease(0.10, 0.0, abs(f - 0.12)) * flow * 0.55;
        wave += stars(scene, float2(x, v * 2.0) * size + 6.0, 60.0, 0.5);
        body = mix(body, wave, torn * 0.92);
        col = mix(col, body, cover);

        // What the waves throw off
        float stray = exp(-max(-inner, 0.0) * 7.0) * torn * wild * (1.0 - cover);
        col += scene.light * step(0.965, speck) * blink * stray;
        col += wave * stray * 0.22;
    }

    col += (ringA.rgb * ringA.w + ringB.rgb * ringB.w + ringC.rgb * ringC.w) * shown;
    col *= 1.0 - 0.45 * behindText(scene, p);
    return finish(scene, col, p, grain, 0.16);
}
