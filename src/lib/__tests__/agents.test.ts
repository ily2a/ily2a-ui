import { describe, expect, it } from "vitest"
import registry from "../../../registry.json"
import { componentPrompt, docsHref, llmsText } from "../agents"

describe("llms.txt", () => {
  const text = llmsText()

  it("lists every component once, with its docs page", () => {
    for (const item of registry.items) {
      // The backgrounds' engine: it comes along with them, nobody adds it.
      if (item.name === "scene") continue
      expect(docsHref(item), `${item.title} has no docs page in constants/docs.ts`).toBeDefined()
      expect(text.split(`: \`@ily2a/${item.name}\``).length - 1, item.name).toBe(1)
    }
  })

  it("flags the popups that need the CSS line moved", () => {
    expect(text).toContain("`@ily2a/dialog` (popup)")
    expect(text).not.toContain("`@ily2a/button` (popup)")
    // Its CSS is only keyframes.
    expect(text).not.toContain("`@ily2a/carousel` (popup)")
  })
})

describe("componentPrompt", () => {
  it("has the command, the example and the docs, and the CSS step only for popups", () => {
    const dialog = componentPrompt("dialog", "<Dialog />")
    expect(dialog).toContain("npx shadcn@latest add @ily2a/dialog --yes")
    expect(dialog).toContain("<Dialog />")
    expect(dialog).toContain("/docs/components/dialog")
    expect(dialog).toContain("layer.css")
    expect(componentPrompt("button", "<Button />")).not.toContain("layer.css")
  })

  it("refuses a name that isn't in the registry", () => {
    expect(() => componentPrompt("nope", "")).toThrow()
  })
})
