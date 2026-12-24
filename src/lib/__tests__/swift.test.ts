import { describe, expect, it } from "vitest"
import { swiftHref, SWIFT_PAGES, webHref } from "@/constants/swift"
import { pageMarkdown } from "@/lib/docs-markdown"
import { DOCS_PAGES } from "@/lib/docs-pages"
import { llmsText } from "@/lib/agents"
import { SWIFT_COMPONENTS, swiftFiles, swiftInstall, swiftPage, swiftPrompt } from "@/lib/swift"

describe("SwiftUI pages", () => {
  it("has a page for each component in the switch, and no other", () => {
    const pages = Object.keys(DOCS_PAGES).filter((path) => webHref(path) !== path)
    expect(pages.sort()).toEqual(SWIFT_PAGES.map(swiftHref).sort())
    expect(SWIFT_PAGES.filter((path) => !DOCS_PAGES[path])).toEqual([])
  })

  it.each(SWIFT_PAGES)("%s and its SwiftUI page link each other as Markdown", async (web) => {
    expect(await pageMarkdown(web)).toContain(`${swiftHref(web)}.md`)
    const swift = await pageMarkdown(swiftHref(web))
    expect(swift).toContain(`ui.ily2a.net${web}.md`)
    expect(swift).toContain("```swift")
  })
})

describe("what a SwiftUI item installs", () => {
  it("lists its files and the ones it brings, once each", () => {
    expect(swiftFiles("swift-button").map((file) => file.name)).toEqual(["Ily2a/Button.swift", "Ily2a/Theme.swift", "Ily2a/Spinner.swift"])
  })

  it("installs by its whole address, in the prompt too", () => {
    expect(swiftInstall("swift-button")).toBe("npx shadcn@latest add https://ui.ily2a.net/r/swift-button.json")
    expect(swiftPrompt("swift-button", "Button()", "/x")).toContain(swiftInstall("swift-button"))
  })

  it("has every component on a page that installs it, and in llms.txt", async () => {
    const text = llmsText()
    for (const { name } of SWIFT_COMPONENTS) {
      expect(SWIFT_PAGES, name).toContain(swiftPage(name))
      expect(await pageMarkdown(swiftHref(swiftPage(name))), name).toContain(swiftInstall(name))
      expect(text).toContain(`\`${name}\``)
    }
  })

  it("refuses a name that isn't in the registry", () => {
    expect(() => swiftFiles("nope")).toThrow()
  })
})
