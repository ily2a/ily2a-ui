import type { MetadataRoute } from "next"
import { DOCS_NAV } from "@/constants/docs"
import { SITE_URL } from "@/constants/site"
import { swiftHref, SWIFT_PAGES } from "@/constants/swift"

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: SITE_URL }, ...DOCS_NAV.flatMap((group) => group.items).map(({ href }) => ({ url: `${SITE_URL}${href}` })), ...SWIFT_PAGES.map((href) => ({ url: `${SITE_URL}${swiftHref(href)}` }))]
}
