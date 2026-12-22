import { jsonLdHtml } from "@/lib/json-ld"

/** Structured data for search engines, as Next.js's JSON-LD guide writes it. */
export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdHtml(data) }} />
}
