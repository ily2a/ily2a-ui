"use client"

import { useEffect, useRef, useState, type ComponentProps } from "react"
import { cn } from "@/lib/utils"
import { SCENE_HEAD, SCENE_VERTEX } from "./scene-glsl"

const OPEN_SECONDS = 2.4
/** The moment shown when the scene holds still. */
const STILL_SECONDS = 6
const POINTER_DAMPENING = 0.25
/** A DPR-3 phone would draw 9 times the pixels. */
const MAX_DPR = 1.5
/** Keeps a 144 Hz screen to every other frame, and a 60 or 90 Hz one to all of them. */
const MIN_FRAME_MS = 10
/** This many frames in a row over this long, and the scene stops moving: the page needs the time more. */
const SLOW_FRAMES = 8
/** Over 100: Chrome gives any page a frame every 100.7 ms at times (a sleeping screen), however fast the machine. */
const SLOW_FRAME_MS = 120
/** What draws WebGL where there's no graphics card: the processor, a few frames a second. */
const NO_CARD = /swiftshader|llvmpipe|softpipe|basic render|software/i
/** The room beside the text, in px, from which a scene's subject stands there. */
const MIN_ROOM_BESIDE = 150
const COLOURS = ["uInk", "uDeep", "uShade", "uViolet", "uBrand", "uCool", "uLight"]

/** The hero in units of its height, measured from its centre. */
export interface SceneLayout {
  /** Half its width. */
  half: number
  /** Where the text ends, and the room right of it. */
  right: number
  room: number
  /** Whether that room is enough to stand in. */
  beside: boolean
  /** The free strip under the text. */
  under: number
}

/** What every background takes: a <div>'s props, and `paused`. */
export interface SceneBackgroundProps extends Omit<ComponentProps<"div">, "children"> {
  /** Holds the scene still. It always is for people who asked for less motion. */
  paused?: boolean
}

interface SceneProps extends SceneBackgroundProps {
  /** The fragment shader, without the part every scene shares. */
  fragment: string
  /** Keeps a big or dense screen at 60 fps on a laptop's built-in graphics. */
  maxPixels: number
  /** What only this shader reads, flattened: pairs for a vec2[]. */
  uniforms?: Record<string, readonly number[]>
  /** uPlace: where the subject stands, its size and the horizon, as the shader reads them. */
  place: (layout: SceneLayout) => [number, number, number, number]
}

type SceneSetup = Pick<SceneProps, "fragment" | "maxPixels" | "uniforms" | "place">

function hasNoCard(gl: WebGL2RenderingContext) {
  const name = String(gl.getParameter(gl.RENDERER))
  // Chrome and Safari only give the real name to the extension; Firefox warns about the extension.
  const info = /webkit/i.test(name) ? gl.getExtension("WEBGL_debug_renderer_info") : null
  return NO_CARD.test(info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : name)
}

/** The shader on its canvas. It compiles off the main thread where the browser can. */
function createShader(canvas: HTMLCanvasElement, fragment: string) {
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false })
  if (!gl) return null
  const parallel = gl.getExtension("KHR_parallel_shader_compile") as { COMPLETION_STATUS_KHR: number } | null
  const values = new Map<string, readonly number[]>()
  let program: WebGLProgram | null = null
  let places: Map<string, { at: WebGLUniformLocation; type: number }> | null = null
  let fence: WebGLSync | null = null

  const build = () => {
    places = null
    program = gl.createProgram()
    for (const [type, source] of [[gl.VERTEX_SHADER, SCENE_VERTEX], [gl.FRAGMENT_SHADER, SCENE_HEAD + fragment]] as const) {
      const shader = gl.createShader(type)
      if (!program || !shader) return
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      gl.attachShader(program, shader)
      gl.deleteShader(shader)
    }
    if (program) gl.linkProgram(program)
  }
  build()

  return {
    build,
    noCard: hasNoCard(gl),
    set: (name: string, ...value: readonly number[]) => values.set(name, value),
    /** "failed" for good: the canvas stays covered. */
    status(): "ready" | "waiting" | "failed" {
      if (places) return "ready"
      if (gl.isContextLost()) return "waiting"
      if (!program) return "failed"
      if (parallel && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)) return "waiting"
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        console.warn("Scene: the shader didn't compile.", gl.getProgramInfoLog(program))
        return "failed"
      }
      places = new Map()
      for (let i = 0; i < gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS); i++) {
        const info = gl.getActiveUniform(program, i)
        const at = info && gl.getUniformLocation(program, info.name)
        if (at) places.set(info.name.replace("[0]", ""), { at, type: info.type })
      }
      return "ready"
    },
    draw() {
      if (!places || gl.isContextLost()) return
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight)
      gl.useProgram(program)
      for (const [name, { at, type }] of places) {
        const value = values.get(name)
        if (!value) continue
        if (type === gl.FLOAT) gl.uniform1fv(at, value)
        else if (type === gl.FLOAT_VEC2) gl.uniform2fv(at, value)
        else if (type === gl.FLOAT_VEC3) gl.uniform3fv(at, value)
        else gl.uniform4fv(at, value)
      }
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
    /** Whether the first frame is done, asked without waiting for it. */
    finished() {
      if (gl.isContextLost()) return true
      if (!fence) {
        fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)
        gl.flush()
      }
      return !fence || gl.getSyncParameter(fence, gl.SYNC_STATUS) === gl.SIGNALED
    },
    release() {
      gl.deleteProgram(program)
      gl.getExtension("WEBGL_lose_context")?.loseContext()
    },
  }
}

/** --scene-1 to 7 as they come out on this element, in any notation, as 0 to 1. */
function readColours(host: HTMLElement) {
  const probe = host.appendChild(document.createElement("span"))
  probe.style.transition = "none"
  const pixel = document.createElement("canvas")
  pixel.width = pixel.height = 1
  const context = pixel.getContext("2d", { willReadFrequently: true })
  const colours = COLOURS.map((_, index) => {
    probe.style.color = `var(--scene-${index + 1})`
    if (!context) return [0, 0, 0]
    context.fillStyle = getComputedStyle(probe).color
    context.fillRect(0, 0, 1, 1)
    return [...context.getImageData(0, 0, 1, 1).data.slice(0, 3)].map((channel) => channel / 255)
  })
  probe.remove()
  return colours
}

/** Runs a scene in `host` until `stop`. Off-screen or in a hidden tab, it doesn't draw; too slow, it draws one still frame. */
function runScene(host: HTMLElement, { fragment, maxPixels, uniforms, place }: SceneSetup, onFirstFrame: () => void) {
  const canvas = document.createElement("canvas")
  canvas.className = "block size-full"
  const lessMotion = window.matchMedia("(prefers-reduced-motion: reduce)")
  const darkMode = window.matchMedia("(prefers-color-scheme: dark)")
  // Past the scene's own layer, to the section it fills.
  const text = host.parentElement?.parentElement?.querySelector("[data-hero-text]")

  let shader: ReturnType<typeof createShader> = null
  let raf = 0
  let visible = false
  let paused = false
  let drawn = false
  let shown = false
  let slow = false
  let slowFrames = 0
  let elapsed = 0
  let last = 0
  let mouse: { x: number; y: number } | null = null
  let pointer: [number, number] | null = null
  let awake = 0

  const isStill = () => paused || lessMotion.matches || slow
  const request = () => {
    if (!raf && visible && shader) raf = requestAnimationFrame(tick)
  }

  function tick(now: number) {
    raf = 0
    const status = shader?.status()
    if (!shader || !status || status === "failed") return
    if (status === "waiting" || (!isStill() && last && now - last < MIN_FRAME_MS)) return request()

    // On the page sooner, an unfinished canvas would hold everything up: a second, with no graphics card.
    if (drawn && !shown) {
      if (!shader.finished()) return request()
      shown = true
      host.append(canvas)
      onFirstFrame()
      last = 0
      if (isStill()) return
    }

    slowFrames = last && now - last > SLOW_FRAME_MS ? slowFrames + 1 : 0
    if (slowFrames >= SLOW_FRAMES) {
      slow = true
      elapsed = STILL_SECONDS
    }
    const dt = last ? Math.min((now - last) / 1000, 0.1) : 0
    last = now
    if (isStill()) {
      elapsed ||= STILL_SECONDS
      last = 0
    } else {
      elapsed += dt
      if (mouse) {
        const rect = host.getBoundingClientRect()
        const x = (mouse.x - rect.left - rect.width / 2) / rect.height
        const y = (rect.height / 2 - (mouse.y - rect.top)) / rect.height
        const ease = 1 - Math.exp(-dt / POINTER_DAMPENING)
        // The first time, start where the pointer is rather than sweep over from the middle.
        pointer ??= [x, y]
        pointer = [pointer[0] + (x - pointer[0]) * ease, pointer[1] + (y - pointer[1]) * ease]
        awake += (1 - awake) * ease
        shader.set("uPointer", ...pointer)
        shader.set("uAwake", awake)
      }
      request()
    }
    shader.set("uTime", elapsed)
    shader.set("uOpen", 1 - (1 - Math.min(elapsed / OPEN_SECONDS, 1)) ** 3)
    shader.draw()
    if (!drawn) {
      drawn = true
      request()
    }
  }

  const fit = () => {
    const rect = host.getBoundingClientRect()
    if (!shader || !rect.width || !rect.height) return
    const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR, Math.sqrt(maxPixels / (rect.width * rect.height)))
    const [width, height] = [Math.round(rect.width * dpr), Math.round(rect.height * dpr)]
    // Setting a size clears the canvas, even the same size.
    if (canvas.width !== width) canvas.width = width
    if (canvas.height !== height) canvas.height = height
    shader.set("uResolution", width, height)
    shader.set("uPixel", dpr)

    const half = rect.width / rect.height / 2
    const box = text?.getBoundingClientRect()
    if (box) {
      const x = (px: number) => (px - rect.left - rect.width / 2) / rect.height
      const y = (px: number) => (rect.height / 2 - (px - rect.top)) / rect.height
      shader.set("uText", x(box.left), y(box.bottom), x(box.right), y(box.top))
      const room = rect.right - box.right
      shader.set("uPlace", ...place({
        half,
        right: x(box.right),
        room: room / rect.height,
        beside: room >= MIN_ROOM_BESIDE,
        under: (rect.bottom - box.bottom) / rect.height,
      }))
    } else {
      // No text: the subject takes about the middle, and nothing is held back.
      const right = -Math.min(0.3, half * 0.6)
      shader.set("uText", -9, -9, -9, -9)
      shader.set("uPlace", ...place({ half, right, room: half - right, beside: true, under: 1 }))
    }
    // Now, or a resize would show one empty frame.
    if (drawn) shader.draw()
    request()
  }

  const paint = () => {
    for (const [index, colour] of readColours(host).entries()) shader?.set(COLOURS[index] ?? "", ...colour)
    request()
  }

  const onPointerMove = (event: PointerEvent) => { mouse = { x: event.clientX, y: event.clientY } }
  // Without preventDefault the browser never gives the context back.
  const onLost = (event: Event) => event.preventDefault()
  const onRestored = () => {
    shader?.build()
    request()
  }

  // The text can settle after the canvas: a late font, a line that wraps.
  const sizes = new ResizeObserver(fit)
  const theme = new MutationObserver(paint)

  const start = () => {
    shader = createShader(canvas, fragment)
    if (!shader) return
    slow = shader.noCard
    shader.set("uPointer", 0, 0)
    shader.set("uAwake", 0)
    for (const [name, value] of Object.entries(uniforms ?? {})) shader.set(name, ...value)
    paint()
    fit()
    sizes.observe(host)
    if (text) sizes.observe(text)
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style", "data-theme"] })
    darkMode.addEventListener("change", paint)
    lessMotion.addEventListener("change", request)
    canvas.addEventListener("webglcontextlost", onLost)
    canvas.addEventListener("webglcontextrestored", onRestored)
    // On window: the hero's text and buttons sit above the canvas.
    window.addEventListener("pointermove", onPointerMove, { passive: true })
  }

  let started = false
  const view = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? false
    last = 0
    if (visible && !started) {
      started = true
      start()
    }
    request()
    if (!visible) {
      cancelAnimationFrame(raf)
      raf = 0
    }
  }, { rootMargin: "200px" })
  view.observe(host)

  return {
    pause(next: boolean) {
      paused = next
      request()
    },
    stop() {
      cancelAnimationFrame(raf)
      view.disconnect()
      sizes.disconnect()
      theme.disconnect()
      darkMode.removeEventListener("change", paint)
      lessMotion.removeEventListener("change", request)
      canvas.removeEventListener("webglcontextlost", onLost)
      canvas.removeEventListener("webglcontextrestored", onRestored)
      window.removeEventListener("pointermove", onPointerMove)
      shader?.release()
      shader = null
      canvas.remove()
    },
  }
}

/**
 * Fills its parent, behind what's in it: give that parent `relative isolate`,
 * and the words `data-hero-text`, so the scene stands beside or under them.
 * The scene is set once, on mount.
 */
export function Scene({ fragment, maxPixels, uniforms, place, paused = false, className, ...props }: SceneProps) {
  const host = useRef<HTMLDivElement>(null)
  const running = useRef<ReturnType<typeof runScene>>(null)
  const setup = useRef<SceneSetup>({ fragment, maxPixels, uniforms, place })
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (!host.current) return
    const scene = runScene(host.current, setup.current, () => setReady(true))
    running.current = scene
    return () => {
      scene.stop()
      setReady(false)
    }
  }, [])
  useEffect(() => { running.current?.pause(paused) }, [paused])

  return (
    <div aria-hidden="true" data-slot="scene" className={cn("pointer-events-none absolute inset-0 -z-10 overflow-hidden bg-(--scene-1)", className)} {...props}>
      <div ref={host} className={cn("absolute inset-0 transition-opacity duration-300 ease-out", !ready && "opacity-0")} />
    </div>
  )
}
