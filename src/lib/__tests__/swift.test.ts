import { readdirSync, readFileSync } from "node:fs"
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

describe("a SwiftUI component in a language that reads from the right", () => {
  const files = readdirSync("swift/Components").map((file) => ({ file, code: readFileSync(`swift/Components/${file}`, "utf8").replace(/^\s*\/\/.*$/gm, "") }))
  const count = (code: string, pattern: RegExp) => code.match(pattern)?.length ?? 0

  it("turns an arrow's icon, and nothing larger", () => {
    // SwiftUI places a button and a bar from the right by itself. A flip mirrors all that's in it, words too.
    const larger = files.filter(({ code }) => count(code, /\.flipsForRight/g) !== count(code, /\.icon\(\d+\)\s*\.flipsForRight/g))
    expect(larger.map(({ file }) => file)).toEqual([])
  })

  it("says which way it counts when it follows a finger or a place on the screen", () => {
    // A Dialog only goes up and down, and SidewaysDrag hands on the finger's own distance.
    const free = ["Dialog.swift", "SidewaysDrag.swift"]
    const silent = files.filter(({ code }) => /SidewaysDrag\(|\.translation\b|location\.x|in: \.global/.test(code) && !code.includes("layoutDirection"))
    expect(silent.map(({ file }) => file)).toEqual(free)
  })

  it("keeps its ticks as they are", () => {
    const turned = files.filter(({ code }) => /struct \w*(Tick|Mark)\w*: Shape/.test(code) && !/layoutDirectionBehavior|\.layoutDirection, \.leftToRight/.test(code))
    expect(turned.map(({ file }) => file)).toEqual([])
  })
})

it("runs every UI test: each is in a row of the workflow, where our Mac script takes its lists", () => {
  const run = new Set(readFileSync(".github/workflows/swift.yml", "utf8").match(/\btest[A-Z]\w+/g))
  const written = readdirSync("swift/UITests").flatMap((file) => [...readFileSync(`swift/UITests/${file}`, "utf8").matchAll(/func (test\w+)\(\)/g)].map(([, name]) => name!))
  expect(written.filter((name) => !run.has(name))).toEqual([])
  expect([...run].filter((name) => !written.includes(name))).toEqual([])
})

it("strengthens shadow and onPictureEdge under Increase Contrast", () => {
  const theme = readFileSync("swift/Components/Theme.swift", "utf8")
  expect(theme).toMatch(/var shadow = [^\n]*underIncreasedContrast/)
  expect(theme).toMatch(/var onPictureEdge: Color \{ [^\n]*underIncreasedContrast/)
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

  it("says what else to add when the usage has something the install doesn't bring", async () => {
    const styles: [RegExp, string][] = [[/buttonStyle\(\.ily2a/, "swift-button"], [/toggleStyle\(\.ily2aSwitch/, "swift-switch"], [/toggleStyle\(\.ily2a\b/, "swift-toggle"]]
    const types = SWIFT_COMPONENTS.flatMap(({ name, files }): [RegExp, string][] =>
      files.flatMap(({ path }) =>
        [...readFileSync(`swift/${path}`, "utf8").matchAll(/^(?:nonisolated )?struct (\w+)/gm)].map(([, type]): [RegExp, string] => [new RegExp(`\\b${type}\\b`), name]),
      ),
    )
    for (const web of SWIFT_PAGES) {
      const page = (await pageMarkdown(swiftHref(web)))!
      const usage = page.split("## Usage")[1]!.split("```swift")[1]!.split("```")[0]!.replace(/"[^"]*"/g, "")
      const item = page.match(/r\/(swift-[\w-]+)\.json/)![1]!
      const brought = swiftFiles(item).map((file) => file.name)
      for (const [pattern, name] of [...styles, ...types]) {
        if (!pattern.test(usage) || swiftFiles(name).slice(0, 1).every((file) => brought.includes(file.name))) continue
        expect(page, `${web} uses ${name}`).toContain(swiftInstall(name))
      }
    }
  })

  it("refuses a name that isn't in the registry", () => {
    expect(() => swiftFiles("nope")).toThrow()
  })
})
