"use client"

import { useEffect, type RefObject } from "react"
import { REDUCED_MOTION_QUERY } from "@/constants/tokens"

// Copied from ily2a.net (src/hooks/useWebGLBackground.ts), without its modal
// store: nothing on the home page covers the hero.

const ROOT_MARGIN_PX = 200

export interface WebGLBackgroundContext {
  canvas: HTMLCanvasElement
  isContextLost: () => boolean
  /** One animated frame; t is the requestAnimationFrame timestamp (ms). */
  render: (t: number) => void
  /** One still frame, for reduced motion. */
  renderStatic: () => void
  resize: () => void
  dispose: () => void
}

type WebGLBackgroundSetup = (container: HTMLElement) => WebGLBackgroundContext

// Runs a WebGL background: pauses off-screen and in a hidden tab, draws one
// still frame under reduced motion, rebuilds after a lost context, and stays
// empty when there's no WebGL (setup throws), so the page never breaks.
// Mount-only: setup reads its props once.
export function useWebGLBackground(
  containerRef: RefObject<HTMLElement | null>,
  setup: WebGLBackgroundSetup,
): void {
  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    let ctx: WebGLBackgroundContext | null = null
    let raf = 0
    let isVisible = isWithinViewport(container)
    let tabVisible = !document.hidden
    const mq = window.matchMedia(REDUCED_MOTION_QUERY)
    let reduced = mq.matches

    const canRun = () => isVisible && tabVisible && !reduced

    const loop = (t: number) => {
      if (!ctx || ctx.isContextLost()) { raf = 0; return }
      raf = requestAnimationFrame(loop)
      ctx.render(t)
    }
    const stop = () => { if (raf) { cancelAnimationFrame(raf); raf = 0 } }
    const start = () => { if (!raf && ctx && canRun()) raf = requestAnimationFrame(loop) }
    const sync = () => { if (canRun()) start(); else stop() }
    const paintStatic = () => { ctx?.renderStatic() }

    let ro: ResizeObserver | null = null
    let onContextLost: ((e: Event) => void) | null = null
    let onContextRestored: (() => void) | null = null

    const buildGl = (): boolean => {
      try {
        ctx = setup(container)
      } catch (err) {
        console.warn("[useWebGLBackground] setup failed, background left empty:", err)
        return false
      }
      ctx.resize()

      // A resize clears the drawing buffer; under reduced motion no loop redraws it.
      ro = new ResizeObserver(() => {
        ctx?.resize()
        if (reduced) paintStatic()
      })
      ro.observe(container)

      onContextLost = (e: Event) => {
        // Without preventDefault the browser never fires `restored`.
        e.preventDefault()
        stop()
      }
      onContextRestored = () => {
        teardownGl()
        if (!buildGl()) return
        if (reduced) paintStatic()
        else sync()
      }
      ctx.canvas.addEventListener("webglcontextlost", onContextLost)
      ctx.canvas.addEventListener("webglcontextrestored", onContextRestored)
      return true
    }

    const teardownGl = () => {
      stop()
      ro?.disconnect()
      ro = null
      if (ctx) {
        if (onContextLost) ctx.canvas.removeEventListener("webglcontextlost", onContextLost)
        if (onContextRestored) ctx.canvas.removeEventListener("webglcontextrestored", onContextRestored)
        ctx.dispose()
      }
      ctx = null
    }

    if (!buildGl()) return

    const io = new IntersectionObserver(([entry]) => {
      if (!entry) return
      isVisible = entry.isIntersecting
      sync()
    }, { rootMargin: `${ROOT_MARGIN_PX}px` })
    io.observe(container)

    const onVisibility = () => { tabVisible = !document.hidden; sync() }
    document.addEventListener("visibilitychange", onVisibility)

    const onReducedChange = (e: MediaQueryListEvent) => {
      reduced = e.matches
      if (reduced) { stop(); paintStatic() }
      else sync()
    }
    mq.addEventListener("change", onReducedChange)

    if (reduced) paintStatic()
    else sync()

    return () => {
      io.disconnect()
      document.removeEventListener("visibilitychange", onVisibility)
      mq.removeEventListener("change", onReducedChange)
      teardownGl()
    }
  // Mount-only by design: setup and the ref are read once.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
}

function isWithinViewport(el: HTMLElement): boolean {
  const rect = el.getBoundingClientRect()
  const vh = window.innerHeight || document.documentElement.clientHeight
  const vw = window.innerWidth || document.documentElement.clientWidth
  return (
    rect.bottom > -ROOT_MARGIN_PX &&
    rect.top < vh + ROOT_MARGIN_PX &&
    rect.right > -ROOT_MARGIN_PX &&
    rect.left < vw + ROOT_MARGIN_PX
  )
}
