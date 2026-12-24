import { DOCS_NAV, GITHUB_URL } from "@/constants/docs"
import { AUTHOR_NAME, AUTHOR_URL, GITHUB_PROFILE_URL, LINKEDIN_URL, SITE_DESCRIPTION, SITE_NAME, SITE_URL, X_URL } from "@/constants/site"

// What search engines read about the site. The person is written as the portfolio writes it.
const AUTHOR = {
  "@type": "Person",
  name: AUTHOR_NAME,
  url: AUTHOR_URL,
  jobTitle: "Design Engineer",
  sameAs: [LINKEDIN_URL, GITHUB_PROFILE_URL, X_URL],
}

const SITE = { "@type": "WebSite", name: SITE_NAME, url: SITE_URL }

export function homeJsonLd() {
  return [
    { "@context": "https://schema.org", ...SITE, description: SITE_DESCRIPTION, author: AUTHOR },
    {
      "@context": "https://schema.org",
      "@type": "SoftwareSourceCode",
      name: SITE_NAME,
      description: SITE_DESCRIPTION,
      url: SITE_URL,
      codeRepository: GITHUB_URL,
      license: "https://opensource.org/licenses/MIT",
      programmingLanguage: ["TypeScript", "Swift"],
      runtimePlatform: ["React", "iOS"],
      author: AUTHOR,
    },
  ]
}

/** A docs page: an article, and the trail from the home page to it. */
export function docJsonLd({ title, description, href: own }: { title: string; description: string; href?: string }) {
  const href = own ?? DOCS_NAV.flatMap((group) => group.items).find((item) => item.title === title)?.href
  const url = href ? `${SITE_URL}${href}` : undefined
  const trail = [
    { name: SITE_NAME, item: SITE_URL },
    { name: "Docs", item: `${SITE_URL}/docs` },
    ...(href === "/docs" ? [] : [{ name: title, item: url }]),
  ]
  return [
    { "@context": "https://schema.org", "@type": "TechArticle", headline: title, description, url, author: AUTHOR, isPartOf: SITE },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: trail.map((step, index) => ({ "@type": "ListItem", position: index + 1, ...step })),
    },
  ]
}

/** The script's text. `<` is escaped so a value can't close the tag. */
export function jsonLdHtml(data: object) {
  return JSON.stringify(data).replace(/</g, "\\u003c")
}
