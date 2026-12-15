import { beforeAll } from "vitest"

declare global {
  var __UI_SDK_STRICT__: boolean | undefined
}

// jsdom lacks these; the components only need them to exist.
export function setupDom() {
  beforeAll(() => {
    globalThis.__UI_SDK_STRICT__ = true
    globalThis.ResizeObserver ??= class {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
    Element.prototype.getAnimations ??= () => []
    Element.prototype.scrollIntoView ??= () => {}
    window.matchMedia ??= ((query: string) => ({
      matches: true,
      media: query,
      addEventListener() {},
      removeEventListener() {},
    })) as unknown as typeof window.matchMedia
  })
}
