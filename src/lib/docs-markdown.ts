import { Children, Fragment, isValidElement, type ReactNode } from "react"
import { AgentPrompt } from "@/components/docs/agent-prompt"
import { CodeBlock } from "@/components/docs/code-block"
import { ComponentCards } from "@/components/docs/component-cards"
import { Tags } from "@/components/docs/component-page"
import { DocPage, Step, Steps } from "@/components/docs/doc-page"
import { Cell, Preview } from "@/components/docs/preview"
import { PropsTable, type PropRow } from "@/components/docs/props-table"
import { JsonLd } from "@/components/json-ld"
import { COMPONENT_GROUPS, DOCS_NAV } from "@/constants/docs"
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/constants/site"
import { isSwiftOnly, SWIFT_ONLY, swiftHref, SWIFT_PAGES, webHref } from "@/constants/swift"
import { DOCS_PAGES } from "@/lib/docs-pages"

// Every docs page as Markdown, for coding agents: the page's own words, code and
// tables, written from the same JSX. The live demos are left out; their code isn't.

type Props = Record<string, unknown> & { children?: ReactNode }
/** The page being written, and its code blocks, kept aside while the rest is tidied. */
type Context = { path: string; fences: string[] }

const CLIENT = Symbol.for("react.client.reference")
const SKIP = new Set(["svg", "img", "video", "audio", "canvas", "script", "style", "button", "input", "select", "textarea", "iframe", "aside", "noscript", "picture"])
const BLOCK = new Set(["div", "section", "header", "footer", "figure", "figcaption", "main", "article", "nav", "details", "summary", "dl", "dt", "dd", "form", "fieldset"])

const block = (text: string) => (text.trim() ? `\n\n${text.trim()}\n\n` : "")
const cell = (text: string) => text.replace(/\s+/g, " ").replace(/\|/g, "\\|").trim()

function fence(context: Context, code: string, lang = "", label?: string) {
  const ticks = code.includes("```") ? "````" : "```"
  context.fences.push(`${ticks}${lang}${label ? ` title="${label}"` : ""}\n${code.replace(/\n$/, "")}\n${ticks}`)
  return block(`\u0000${context.fences.length - 1}\u0000`)
}

function table(rows: string[][]) {
  if (!rows.length) return ""
  const width = Math.max(...rows.map((row) => row.length))
  const line = (row: string[]) => `| ${Array.from({ length: width }, (_, index) => row[index] ?? "").join(" | ")} |`
  return block([line(rows[0]!), line(Array(width).fill("---")), ...rows.slice(1).map(line)].join("\n"))
}

/** A link's address, on the element or on the one it renders as (UI SDK's `render={<a href />}`). */
function href(props: Props) {
  if (typeof props.href === "string") return props.href
  const render = props.render
  if (isValidElement(render) && typeof (render.props as Props).href === "string") return (render.props as Props).href as string
  return undefined
}

/** The switch at the top of a page that has both, as a line. */
function platforms(path: string) {
  const web = webHref(path)
  if (!SWIFT_PAGES.includes(web)) return ""
  if (isSwiftOnly(web)) return block("For iOS, in SwiftUI. There's no web version.")
  return block(path === web ? `For the web. The SwiftUI version: ${SITE_URL}${swiftHref(web)}.md` : `For iOS, in SwiftUI. The web version: ${SITE_URL}${web}.md`)
}

/** The words alone, for code. */
function text(node: ReactNode): string {
  if (node == null || typeof node === "boolean") return ""
  if (typeof node === "string" || typeof node === "number") return String(node)
  if (Array.isArray(node)) return node.map(text).join("")
  return isValidElement(node) ? text((node.props as Props).children) : ""
}

async function md(node: ReactNode, context: Context): Promise<string> {
  if (node == null || typeof node === "boolean") return ""
  if (typeof node === "string" || typeof node === "number") return String(node)
  if (Array.isArray(node)) return (await Promise.all(node.map((child) => md(child, context)))).join("")
  if (node instanceof Promise) return md(await node, context)
  if (!isValidElement(node)) return ""
  const { type } = node
  const props = node.props as Props
  const children = () => md(props.children, context)

  if (type === Fragment) return children()
  if (type === DocPage) return `# ${props.title}\n\n${props.description}\n\n${platforms(context.path)}${await md(props.intro as ReactNode, context)}${await children()}`
  if (type === CodeBlock) return fence(context, props.code as string, props.lang as string, props.label as string)
  // The Code tab, not the live demo.
  if (type === Preview) return md(props.code as ReactNode, context)
  if (type === PropsTable) {
    const value = (raw: string) => (raw && !/^[-–—]$/.test(raw.trim()) ? `\`${cell(raw)}\`` : "")
    const rows = (props.rows as PropRow[]).map((row) => [`\`${cell(row.name)}\``, value(row.type), value(row.default), cell(row.description)])
    return table([["Prop", "Type", "Default", "Description"], ...rows])
  }
  if (type === Tags) return block(`Built with ${(props.tags as string[]).join(", ")}.`)
  if (type === Steps) return children()
  if (type === Step) return block(`### ${props.n}. ${props.title}`) + (await children())
  if (type === ComponentCards) return componentList()
  if (type === AgentPrompt || type === Cell || type === JsonLd) return ""

  const link = href(props)
  if (link) {
    const words = (await children()).trim()
    const absolute = link.startsWith("#") ? `${SITE_URL}${context.path}${link}` : link.startsWith("/") ? `${SITE_URL}${link}` : link
    return words ? `[${words}](${absolute})` : ""
  }

  if (typeof type === "string") return intrinsic(type, props, context)
  // A client part can't run here: its words are all it gives.
  if (typeof type !== "function" || (type as { $$typeof?: symbol }).$$typeof === CLIENT) return children()
  // A server component: run it and read what it renders.
  return md(await (type as (props: Props) => ReactNode | Promise<ReactNode>)(props), context)
}

async function intrinsic(tag: string, props: Props, context: Context): Promise<string> {
  const children = () => md(props.children, context)
  if (SKIP.has(tag)) return ""
  if (/^h[1-6]$/.test(tag)) return block(`${"#".repeat(Number(tag[1]))} ${(await children()).trim()}`)
  switch (tag) {
    case "p":
      return block(await children())
    case "br":
      return "\n"
    case "hr":
      return block("---")
    case "strong":
    case "b":
      return `**${(await children()).trim()}**`
    case "em":
    case "i":
      return `_${(await children()).trim()}_`
    case "code":
    case "kbd":
      return `\`${text(props.children)}\``
    case "pre":
      return fence(context, text(props.children))
    case "blockquote":
      return block(tidy(await children()).split("\n").map((line) => `> ${line}`).join("\n"))
    case "ul":
    case "ol":
      return list(props.children, tag === "ol", context)
    case "li":
      return block(`- ${(await children()).trim()}`)
    case "table":
      return table(await rows(props.children, context))
    default:
      return BLOCK.has(tag) ? block(await children()) : children()
  }
}

/** A list's items, out of the fragments pages wrap them in. */
function items(node: ReactNode): ReactNode[] {
  return Children.toArray(node).flatMap((item) => (isValidElement(item) && item.type === Fragment ? items((item.props as Props).children) : [item]))
}

async function list(children: ReactNode, ordered: boolean, context: Context) {
  const lines = await Promise.all(
    items(children).map(async (item, index) => {
      const content = isValidElement(item) && item.type === "li" ? (item.props as Props).children : item
      // A part that renders its own <li> brings its own bullet.
      const [first, ...rest] = tidy(await md(content, context)).replace(/^- /, "").split("\n")
      if (!first) return ""
      return [`${ordered ? `${index + 1}.` : "-"} ${first}`, ...rest.map((line) => (line ? `   ${line}` : line))].join("\n")
    }),
  )
  return block(lines.filter(Boolean).join("\n"))
}

async function rows(node: ReactNode, context: Context): Promise<string[][]> {
  const out: string[][] = []
  for (const child of items(node)) {
    if (!isValidElement(child)) continue
    const props = child.props as Props
    if (child.type !== "tr") {
      out.push(...(await rows(props.children, context)))
      continue
    }
    const cells = items(props.children).filter((part) => isValidElement(part) && (part.type === "td" || part.type === "th"))
    out.push(await Promise.all(cells.map(async (part) => cell(tidy(await md((part as { props: Props }).props.children, context))))))
  }
  return out
}

/** The component list on the docs home, without its live cards. */
function componentList() {
  return COMPONENT_GROUPS.map((group) => block(`### ${group.title}\n\n${group.items.map((item) => `- [${item.title}](${SITE_URL}${item.href})`).join("\n")}`)).join("")
}

/** One space between words, one blank line between blocks, none at the ends. Code is kept aside, untouched. */
function tidy(markdown: string) {
  return markdown.replace(/(\S) {2,}/g, "$1 ").replace(/\]\(([^)\s]+)\)\[/g, "]($1) [").replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim()
}

/** A page's JSX as Markdown. `path` is its address, for the links to its own sections. */
export async function toMarkdown(node: ReactNode, path: string) {
  const context: Context = { path, fences: [] }
  const markdown = tidy(await md(node, context))
  return `${markdown.replace(/\u0000(\d+)\u0000/g, (_, index: string) => context.fences[Number(index)]!)}\n`
}

/** One docs page as Markdown, or nothing for an address that isn't one. */
export async function pageMarkdown(path: string): Promise<string | undefined> {
  const load = DOCS_PAGES[path]
  if (!load) return undefined
  const { default: Page } = await load()
  return toMarkdown(await Page(), path)
}

/** Every docs page in one file, in the order of the docs' menu. */
export async function llmsFullText() {
  const web = [...new Set(DOCS_NAV.flatMap((group) => [...group.items, ...(SWIFT_ONLY[group.title] ?? [])].map((item) => item.href.split("#")[0]!)))]
  const paths = web.flatMap((path) => (isSwiftOnly(path) ? [swiftHref(path)] : SWIFT_PAGES.includes(path) ? [path, swiftHref(path)] : [path]))
  const pages = await Promise.all(paths.map(async (path) => `Source: ${SITE_URL}${path}\n\n${await pageMarkdown(path)}`))
  return `# ${SITE_NAME}\n\n> ${SITE_DESCRIPTION}\n\n${pages.join("\n---\n\n")}`
}
