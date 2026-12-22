import { readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"
import { CodeBlock } from "@/components/docs/code-block"
import { DocPage, Section, Step, Steps } from "@/components/docs/doc-page"
import { PropsTable } from "@/components/docs/props-table"
import { DOCS_NAV } from "@/constants/docs"
import { SITE_URL } from "@/constants/site"
import { toMarkdown } from "@/lib/docs-markdown"
import { DOCS_PAGES } from "@/lib/docs-pages"

const app = join(process.cwd(), "src/app")
const routes = readdirSync(join(app, "docs"), { recursive: true, encoding: "utf8" })
  .filter((file) => /(^|[\\/])page\.tsx$/.test(file))
  .map((file) => `/docs/${file.replace(/\\/g, "/").replace(/\/?page\.tsx$/, "")}`.replace(/\/$/, ""))
  .sort()

describe("docs pages as Markdown", () => {
  it("lists every docs page", () => {
    expect(Object.keys(DOCS_PAGES).sort()).toEqual(routes)
  })

  it("has every page in the menu", () => {
    const menu = DOCS_NAV.flatMap((group) => group.items.map((item) => item.href.split("#")[0]!))
    expect(menu.filter((href) => !DOCS_PAGES[href])).toEqual([])
  })

  it("loads each page from its own address", () => {
    const source = readFileSync(join(process.cwd(), "src/lib/docs-pages.ts"), "utf8")
    const pairs = [...source.matchAll(/"(\/docs[^"]*)": \(\) => import\("@\/app(\/docs[^"]*)\/page"\)/g)]
    expect(pairs).toHaveLength(routes.length)
    expect(pairs.filter(([, address, folder]) => address !== folder)).toEqual([])
  })
})

describe("toMarkdown", () => {
  const page = (
    <DocPage group="Components" title="Thing" description="What it does." intro={<p>It has <code>size</code>.</p>} sections={[]}>
      <Section id="usage" title="Usage">
        <p>
          Read <a href="/docs/installation">Installation</a> and <a href="#props">the props</a>, or <a href="https://ui.shadcn.com">shadcn</a>.
        </p>
        <CodeBlock code={'import { Thing } from "@/components/ily2a/thing"\n\n<Thing   size="sm" />\n'} lang="tsx" label="page.tsx" />
        <ul>
          <li>One <strong>bold</strong> line</li>
          <>
            <li>Two</li>
          </>
        </ul>
      </Section>
      <PropsTable
        rows={[
          { name: "size", type: '"sm" | "default"', default: '"default"', description: "Its height." },
          { name: "onChange", type: "(value: string) => void", default: "-", description: "Called with the value." },
        ]}
      />
      <Steps>
        <Step n={1} title="Install">
          <p>Run it.</p>
        </Step>
      </Steps>
      <svg aria-hidden="true" />
      <button type="button">Not words for an agent</button>
    </DocPage>
  )

  it("writes the page's words, links, code and tables", async () => {
    expect(await toMarkdown(page, "/docs/components/thing")).toBe(
      [
        "# Thing",
        "",
        "What it does.",
        "",
        "It has `size`.",
        "",
        "## Usage",
        "",
        `Read [Installation](${SITE_URL}/docs/installation) and [the props](${SITE_URL}/docs/components/thing#props), or [shadcn](https://ui.shadcn.com).`,
        "",
        '```tsx title="page.tsx"',
        'import { Thing } from "@/components/ily2a/thing"',
        "",
        '<Thing   size="sm" />',
        "```",
        "",
        "- One **bold** line",
        "- Two",
        "",
        "| Prop | Type | Default | Description |",
        "| --- | --- | --- | --- |",
        '| `size` | `"sm" \\| "default"` | `"default"` | Its height. |',
        "| `onChange` | `(value: string) => void` | | Called with the value. |",
        "",
        "### 1. Install",
        "",
        "Run it.",
        "",
      ].join("\n"),
    )
  })
})
