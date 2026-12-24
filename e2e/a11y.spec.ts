import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"
import { DOCS_NAV } from "@/constants/docs"
import { swiftHref, SWIFT_PAGES } from "@/constants/swift"

// WCAG 2.2 A and AA, as far as axe can check them, on the home page and every docs page.
// The site is dark only, so there is one theme. The colour tokens' own contrast is in
// src/constants/__tests__/contrast.test.ts, and High Contrast in the registry test.
const PAGES = ["/", ...new Set(DOCS_NAV.flatMap((group) => group.items.map((item) => item.href.split("#")[0]!))), ...SWIFT_PAGES.map(swiftHref)]

// UI SDK names a tree item by its own row, through aria-labelledby, and an open folder holds its
// files' rows: axe reads their words as the folder's visible text too. Each row has its own name,
// so this one check skips an open folder, and nothing else.
const openFolder = (html: string) => html.includes('role="treeitem"') && html.includes('aria-expanded="true"')

for (const path of PAGES) {
  test(`${path} passes axe`, async ({ page }) => {
    await page.goto(path, { waitUntil: "networkidle" })
    await page.locator("main").first().waitFor()
    // UI SDK makes a viewport that scrolls a tab stop once it has measured it, after the first paint.
    // Two frames weren't enough on CI's slower machine with the overview's 103 previews: wait for it.
    // A viewport that never gets there times out here, and axe below still reports it.
    await page
      .waitForFunction(
        () =>
          [...document.querySelectorAll<HTMLElement>("[data-slot=scroll-area-viewport]")].every(
            (viewport) =>
              viewport.tabIndex >= 0 ||
              (viewport.scrollHeight <= viewport.clientHeight && viewport.scrollWidth <= viewport.clientWidth) ||
              !!viewport.querySelector("a[href], button, input, select, textarea, [tabindex]"),
          ),
        undefined,
        { timeout: 5000 },
      )
      .catch(() => {})
    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      // Next's dev overlay, when the check runs on the dev server.
      .exclude("nextjs-portal")
      .analyze()
    const found = violations
      .map((violation) => (violation.id === "label-content-name-mismatch" ? { ...violation, nodes: violation.nodes.filter((node) => !openFolder(node.html)) } : violation))
      .filter((violation) => violation.nodes.length > 0)
    expect(found.map(({ id, help, nodes }) => `${id}: ${help} (${nodes.map((node) => node.target.join(" ")).join(", ")})`)).toEqual([])
  })
}
