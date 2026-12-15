"use client"

import { useEffect, useRef, useState } from "react"
import { motion } from "motion/react"
import { HERO_BG_FADE, HERO_BG_OPACITY, HERO_BG_REVEAL } from "@/constants/animations"
import { HERO_BG } from "@/constants/tokens"
import { createShaderCanvas, hexToRgbNormalized } from "./shader-canvas"
import { useWebGLBackground } from "./use-webgl-background"

// ily2a.net's hero background (src/components/backgrounds/HeroBg.tsx and the
// HeroBackground in HeroSection.tsx), same shader and settings. Site only.
//
// The shader started as React Bits' GradientBlinds (c) David Haz. Its licence,
// in LICENSE-react-bits.md beside this file, allows it in a site but not
// redistributed as a component: never make this a registry item.

const VERTEX_SHADER = `
attribute vec2 position;
attribute vec2 uv;
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}
`

const FRAGMENT_SHADER = `
#ifdef GL_ES
precision mediump float;
#endif
uniform vec3  iResolution;
uniform vec2  iMouse;
uniform float iTime;
uniform float uAngle;
uniform float uNoise;
uniform float uBlindCount;
uniform float uSpotlightRadius;
uniform float uSpotlightSoftness;
uniform float uSpotlightOpacity;
uniform vec3  uColor0;
uniform vec3  uColor1;
uniform vec3  uColor2;
uniform vec3  uColor3;
varying vec2 vUv;

float rand(vec2 co){
  return fract(sin(dot(co, vec2(12.9898,78.233))) * 43758.5453);
}
vec2 rotate2D(vec2 p, float a){
  float c = cos(a); float s = sin(a);
  return mat2(c, -s, s, c) * p;
}
vec3 getGradientColor(float t){
  float scaled = clamp(t, 0.0, 1.0) * 3.0;
  float seg = floor(scaled);
  float f = fract(scaled);
  if (seg < 1.0) return mix(uColor0, uColor1, f);
  if (seg < 2.0) return mix(uColor1, uColor2, f);
  if (seg < 3.0) return mix(uColor2, uColor3, f);
  return uColor3;
}

void mainImage(out vec4 fragColor, in vec2 fragCoord) {
  vec2 uv0 = fragCoord.xy / iResolution.xy;
  float aspect = iResolution.x / iResolution.y;
  vec2 p = uv0 * 2.0 - 1.0;
  p.x *= aspect;
  vec2 pr = rotate2D(p, uAngle);
  pr.x /= aspect;
  vec2 uv = pr * 0.5 + 0.5;
  float t = uv.x;
  t = 1.0 - abs(1.0 - 2.0 * fract(t));
  vec3 base = getGradientColor(t);
  vec2 offset = vec2(iMouse.x / iResolution.x, iMouse.y / iResolution.y);
  float d = length(uv0 - offset);
  float r = max(uSpotlightRadius, 1e-4);
  float dn = d / r;
  float spot = (1.0 - 2.0 * pow(dn, uSpotlightSoftness)) * uSpotlightOpacity;
  vec3 cir = vec3(spot);
  float stripe = fract(uv.x * max(uBlindCount, 1.0));
  vec3 ran = vec3(stripe);
  vec3 col = cir + base - ran;
  col += (rand(gl_FragCoord.xy + iTime) - 0.5) * uNoise;
  fragColor = vec4(col, 1.0);
}

void main() {
  vec4 color;
  mainImage(color, vUv * iResolution.xy);
  gl_FragColor = color;
}
`

// The portfolio's values for its hero.
const ANGLE = 45
const NOISE = 0.14
const BLIND_COUNT = 20
const BLIND_MIN_WIDTH = 60
const MOUSE_DAMPENING = 0.2
const SPOTLIGHT = { radius: 0.6, softness: 1.2, opacity: 0.8 }
const AUTO_SPEED = 0.35
const ATTRACT_RADIUS = 0.35

function HeroCanvas({ onFirstFrame }: { onFirstFrame: () => void }) {
  const containerRef = useRef<HTMLDivElement>(null)
  const onFirstFrameRef = useRef(onFirstFrame)
  useEffect(() => { onFirstFrameRef.current = onFirstFrame }, [onFirstFrame])

  useWebGLBackground(containerRef, (container) => {
    const { renderer, gl, canvas, uniforms, draw, isContextLost, release } = createShaderCanvas(container, {
      // No antialias: it doubles pixel work on Retina for no visible gain in a shader.
      renderer: { alpha: true, antialias: false },
      vertex: VERTEX_SHADER,
      fragment: FRAGMENT_SHADER,
      uniforms: (gl) => ({
        iResolution: { value: [gl.drawingBufferWidth, gl.drawingBufferHeight, 1] },
        iMouse: { value: [0, 0] },
        iTime: { value: 0 },
        uAngle: { value: (ANGLE * Math.PI) / 180 },
        uNoise: { value: NOISE },
        uBlindCount: { value: BLIND_COUNT },
        uSpotlightRadius: { value: SPOTLIGHT.radius },
        uSpotlightSoftness: { value: SPOTLIGHT.softness },
        uSpotlightOpacity: { value: SPOTLIGHT.opacity },
        uColor0: { value: hexToRgbNormalized(HERO_BG[0]) },
        uColor1: { value: hexToRgbNormalized(HERO_BG[1]) },
        uColor2: { value: hexToRgbNormalized(HERO_BG[2]) },
        uColor3: { value: hexToRgbNormalized(HERO_BG[3]) },
      }),
    })
    canvas.className = "block size-full"

    let rect: DOMRect | null = null
    let mouseTarget: [number, number] = [0, 0]
    let lastTime = 0
    let firstResize = true
    let painted = false

    const resize = () => {
      rect = container.getBoundingClientRect()
      renderer.setSize(rect.width, rect.height)
      uniforms.iResolution.value = [gl.drawingBufferWidth, gl.drawingBufferHeight, 1]
      // Fewer blinds on narrow screens so none gets thinner than BLIND_MIN_WIDTH.
      const maxByMinWidth = Math.max(1, Math.floor(rect.width / BLIND_MIN_WIDTH))
      uniforms.uBlindCount.value = Math.max(1, Math.min(BLIND_COUNT, maxByMinWidth))
      if (firstResize) {
        firstResize = false
        const centre: [number, number] = [gl.drawingBufferWidth / 2, gl.drawingBufferHeight / 2]
        uniforms.iMouse.value = [...centre]
        mouseTarget = centre
      }
    }

    // On window: the hero's text and buttons sit above the canvas.
    const onPointerMove = (e: PointerEvent) => {
      if (!rect) return
      const scale = renderer.dpr || 1
      mouseTarget = [(e.clientX - rect.left) * scale, (rect.height - (e.clientY - rect.top)) * scale]
    }
    // Scrolling moves the canvas without resizing it, so refresh the rect.
    const onScroll = () => { rect = container.getBoundingClientRect() }
    window.addEventListener("pointermove", onPointerMove, { passive: true })
    window.addEventListener("scroll", onScroll, { passive: true })

    const paintFrame = () => {
      try {
        draw()
        if (!painted) {
          painted = true
          onFirstFrameRef.current()
        }
      } catch (e) { console.error(e) }
    }

    return {
      canvas,
      isContextLost,
      resize,
      render(t) {
        const tSec = t * 0.001
        uniforms.iTime.value = tSec
        if (!lastTime) lastTime = t
        const dt = Math.min((t - lastTime) / 1000, 0.1)
        lastTime = t

        const W = gl.drawingBufferWidth
        const H = gl.drawingBufferHeight
        const cur = uniforms.iMouse.value as [number, number]

        // The spotlight drifts on its own path and is pulled toward the
        // pointer when it comes within ATTRACT_RADIUS.
        const ax = (Math.sin(tSec * AUTO_SPEED * 0.7) * 0.38 + 0.5) * W
        const ay = (Math.cos(tSec * AUTO_SPEED * 0.5 + 1.2) * 0.38 + 0.5) * H
        const dx = mouseTarget[0] - cur[0]
        const dy = mouseTarget[1] - cur[1]
        const dist = Math.hypot(dx, dy)
        const maxDist = ATTRACT_RADIUS * Math.max(W, H)
        let targetX = ax
        let targetY = ay
        if (dist < maxDist) {
          const raw = 1 - dist / maxDist
          const ease = raw * raw * (3 - 2 * raw)
          targetX = ax + (mouseTarget[0] - ax) * ease
          targetY = ay + (mouseTarget[1] - ay) * ease
        }
        const factor = Math.min(1, 1 - Math.exp(-dt / MOUSE_DAMPENING))
        cur[0] += (targetX - cur[0]) * factor
        cur[1] += (targetY - cur[1]) * factor

        paintFrame()
      },
      renderStatic: paintFrame,
      dispose() {
        window.removeEventListener("pointermove", onPointerMove)
        window.removeEventListener("scroll", onScroll)
        release()
      },
    }
  })

  return <div ref={containerRef} className="absolute inset-0 mix-blend-lighten" />
}

export function HeroBackground() {
  const [ready, setReady] = useState(false)

  return (
    <motion.div
      aria-hidden="true"
      initial={{ opacity: 0 }}
      animate={{ opacity: HERO_BG_OPACITY }}
      transition={HERO_BG_FADE}
      className="pointer-events-none absolute inset-0"
    >
      <HeroCanvas onFirstFrame={() => setReady(true)} />
      {/* A plain overlay, not a lighten backdrop, so it crossfades to the
          canvas without a brightness spike. It stays if there's no WebGL. */}
      <motion.div
        className="absolute inset-0 bg-[linear-gradient(135deg,var(--color-hero-bg-1)_0%,var(--color-hero-bg-2)_40%,var(--color-hero-bg-3)_75%,var(--color-hero-bg-4)_100%)]"
        initial={{ opacity: 1 }}
        animate={{ opacity: ready ? 0 : 1 }}
        transition={HERO_BG_REVEAL}
      />
    </motion.div>
  )
}
