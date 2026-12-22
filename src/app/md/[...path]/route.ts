import { SITE_URL } from "@/constants/site"
import { pageMarkdown } from "@/lib/docs-markdown"
import { DOCS_PAGES } from "@/lib/docs-pages"

// /docs/components/button.md lands here (next.config's rewrites): the page as Markdown.
export const dynamic = "force-static"
export const dynamicParams = false

export function generateStaticParams() {
  return Object.keys(DOCS_PAGES).map((path) => ({ path: path.slice(1).split("/") }))
}

export async function GET(_request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const path = `/${(await params).path.join("/")}`
  const markdown = await pageMarkdown(path)
  if (!markdown) return new Response("Not found", { status: 404 })
  return new Response(markdown, {
    headers: { "Content-Type": "text/markdown; charset=utf-8", Link: `<${SITE_URL}${path}>; rel="canonical"` },
  })
}
