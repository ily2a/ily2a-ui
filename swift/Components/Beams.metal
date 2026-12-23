#include "Ily2aScene.h"

// Wide beams of light run over a dark plane into a black hole. Each pixel's ray
// is bent on its way, so they curl over its edge and the far side of the plane
// wraps round the top. In the scene, the hole's radius is 1.

namespace {

constant float AWAY = 9.0;  // the camera's distance
constant float ABOVE = 1.5; // and its height over the plane

// The plane's light where a ray lands. rgb, and how solid it is.
float4 beams(Scene scene, float2 at) {
    float r = length(at);
    float x = at.x + 0.10 * at.y;
    float wander = scene.time * 0.045;
    float wide = noise(float2(x * 0.92 + 3.0, wander));
    float fine = noise(float2(x * 2.6 + 40.0, wander * 1.7));
    float beam = ease(0.36, 0.70, wide * 0.74 + fine * 0.26);
    // Light rushing along them, into the hole
    float rush = noise(float2(x * 1.3 + 9.0, at.y * 0.32 - scene.time * 0.85));
    float silk = noise(float2(x * 11.0, at.y * 0.10 - scene.time * 0.30));
    float3 tone = mix(ramp(scene, x * 0.21 + fine * 0.22 - scene.time * 0.012), scene.violet * 1.15, 0.38);
    float3 c = tone * beam * (0.75 + 0.85 * rush) * (0.86 + 0.28 * silk);
    c += mix(scene.brand, scene.light, 0.6) * pow(beam, 4.0) * ease(0.50, 0.85, fine) * (0.35 + 0.65 * rush);
    c += scene.violet * 0.05 * (0.4 + wide);
    float rim = ease(1.5, 2.5, r);
    float far = exp(-max(r - 5.5, 0.0) * 0.20);
    c *= 1.0 + 0.8 * exp(-pow((r - 2.7) / 0.8, 2.0));
    return float4(c * far, rim * mix(0.35, 0.96, far) * ease(21.0, 8.0, r));
}

} // namespace

[[ stitchable ]] half4 beamsScene(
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

    // The hole's shadow spans 2.6 radii at this distance.
    float2 s = (p - scene.place.xy) / scene.place.z * 0.30;
    s = turn(-0.16 + 0.025 * sin(scene.time * 0.11)) * s;

    float3 eye = float3(0.0, ABOVE, -sqrt(AWAY * AWAY - ABOVE * ABOVE));
    float3 ahead = -eye / AWAY;
    float3 side = float3(1.0, 0.0, 0.0);
    float3 ray = normalize(ahead + side * s.x + cross(ahead, side) * s.y);

    float3 pos = eye;
    float3 spin = cross(pos, ray);
    float pull = -1.5 * dot(spin, spin);
    float2 first = float2(0.0);
    float2 second = float2(0.0);
    int hits = 0;
    bool caught = false;
    for (int i = 0; i < 64; i++) {
        float r2 = dot(pos, pos);
        float r = sqrt(r2);
        if (r < 1.0) { caught = true; break; }
        // Out of reach, or the plane's been crossed twice: nothing more to find
        if (hits > 1 || (r > 21.0 && dot(pos, ray) > 0.0)) break;
        float go = clamp(r * 0.15, 0.06, 4.0);
        ray += pos * (pull / (r2 * r2 * r)) * go;
        float3 next = pos + ray * go;
        if (pos.y * next.y < 0.0) {
            float3 hit = mix(pos, next, pos.y / (pos.y - next.y));
            if (hits == 0) first = hit.xz; else second = hit.xz;
            hits++;
        }
        pos = next;
    }

    float3 col = scene.ink * 0.62;
    if (!caught) {
        float3 d = normalize(ray);
        if (d.z > 0.15) col += stars(scene, d.xy / d.z * scene.place.z / 0.30 + float2(scene.time * 0.001, 0.0), 40.0, 0.26) * 0.9;
        col += scene.deep * 0.30 * exp(-abs(d.y) * 5.0);
    }
    // Far one first, the near one over it
    if (hits > 1) { float4 b = beams(scene, second); col = mix(col, b.rgb * scene.open, b.a); }
    if (hits > 0) { float4 b = beams(scene, first); col = mix(col, b.rgb * scene.open, b.a); }

    // Behind the words a soft limit, so the beams keep their shape under it
    float bright = dot(col, float3(0.2126, 0.7152, 0.0722));
    float most = mix(1.6, 0.10, behindText(scene, p));
    col *= most * (1.0 - exp(-bright / most)) / max(bright, 0.001);

    return finish(scene, col, p, grain, 0.14);
}
