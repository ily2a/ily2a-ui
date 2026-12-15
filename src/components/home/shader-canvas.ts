import { Mesh, Program, Renderer, Triangle, type OGLRenderingContext, type RendererOptions } from "ogl"

// Copied from ily2a.net (src/lib/shader-canvas.ts): an ogl renderer drawing one
// full-screen triangle with a shader, its canvas in the container, and the teardown.

/** On a DPR-3 phone a full-screen shader would render 9× the pixels. */
export const MAX_DPR = 1.5

type Uniforms = Record<string, { value: unknown }>

export interface ShaderCanvas<U extends Uniforms> {
  renderer: Renderer
  gl: OGLRenderingContext
  canvas: HTMLCanvasElement
  uniforms: U
  draw: () => void
  isContextLost: () => boolean
  /** ogl's Renderer has no destroy(): free the program and geometry and release the context. */
  release: () => void
}

interface ShaderCanvasOptions<U extends Uniforms> {
  renderer?: Partial<RendererOptions>
  vertex: string
  fragment: string
  /** Built once the context exists, so they can read the drawing buffer. */
  uniforms: (gl: OGLRenderingContext) => U
}

export function createShaderCanvas<U extends Uniforms>(
  container: HTMLElement,
  { renderer: rendererOptions, vertex, fragment, uniforms: buildUniforms }: ShaderCanvasOptions<U>,
): ShaderCanvas<U> {
  const renderer = new Renderer({ dpr: Math.min(window.devicePixelRatio || 1, MAX_DPR), ...rendererOptions })
  const gl = renderer.gl
  const uniforms = buildUniforms(gl)
  const geometry = new Triangle(gl)
  const program = new Program(gl, { vertex, fragment, uniforms })
  const mesh = new Mesh(gl, { geometry, program })
  container.appendChild(gl.canvas)

  return {
    renderer,
    gl,
    canvas: gl.canvas,
    uniforms,
    draw: () => renderer.render({ scene: mesh }),
    isContextLost: () => gl.isContextLost(),
    release() {
      if (gl.canvas.parentNode === container) container.removeChild(gl.canvas)
      program.remove()
      geometry.remove()
      gl.getExtension("WEBGL_lose_context")?.loseContext()
    },
  }
}

export function hexToRgbNormalized(hex: string): [number, number, number] {
  const c = hex.replace("#", "").padEnd(6, "0")
  return [
    Number.parseInt(c.slice(0, 2), 16) / 255,
    Number.parseInt(c.slice(2, 4), 16) / 255,
    Number.parseInt(c.slice(4, 6), 16) / 255,
  ]
}
