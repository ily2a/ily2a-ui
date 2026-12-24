import { describe, expect, it } from "vitest"
import { docsNav, isSwiftOnly, SWIFT_ONLY, SWIFT_REDIRECTS, swiftHref, SWIFT_PAGES, webHref } from "@/constants/swift"
import { pageMarkdown } from "@/lib/docs-markdown"
import { DOCS_NAV } from "@/constants/docs"
import { DOCS_PAGES } from "@/lib/docs-pages"
import { llmsText } from "@/lib/agents"
import { SWIFT_COMPONENTS, swiftFiles, swiftInstall, swiftPage, swiftPrompt } from "@/lib/swift"

describe("SwiftUI pages", () => {
  it("has a page for each component in the switch, and no other", () => {
    const pages = Object.keys(DOCS_PAGES).filter((path) => webHref(path) !== path)
    expect(pages.sort()).toEqual(SWIFT_PAGES.map(swiftHref).sort())
    expect(SWIFT_PAGES.filter((path) => !DOCS_PAGES[path] !== isSwiftOnly(path))).toEqual([])
  })

  it("lists the ones with no web version in the SwiftUI menu alone, in groups that exist", () => {
    const hrefs = (platform: "web" | "swift") => docsNav(platform).flatMap((group) => group.items.map(({ href }) => href))
    const only = Object.values(SWIFT_ONLY).flat().map(({ href }) => href)
    expect(Object.keys(SWIFT_ONLY).filter((title) => !DOCS_NAV.some((group) => group.title === title))).toEqual([])
    for (const href of only) {
      expect(SWIFT_PAGES).toContain(href)
      expect(hrefs("swift")).toContain(swiftHref(href))
      expect(hrefs("web")).not.toContain(href)
      expect(SWIFT_REDIRECTS).toContainEqual({ source: href, destination: swiftHref(href) })
    }
  })

  it.each(SWIFT_PAGES.filter(isSwiftOnly))("%s says it has no web version, and links none", async (web) => {
    const page = await pageMarkdown(swiftHref(web))
    expect(page).toContain("There's no web version.")
    expect(page).not.toContain("Different from the web")
    expect(page).not.toContain(`ui.ily2a.net${web}.md`)
  })

  it.each(SWIFT_PAGES.filter((path) => !isSwiftOnly(path)))("%s and its SwiftUI page link each other as Markdown", async (web) => {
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
