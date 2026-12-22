import { describe, expect, it } from "vitest"
import { DOCS_NAV, GITHUB_URL } from "@/constants/docs"
import { AUTHOR_NAME, GITHUB_PROFILE_URL, LINKEDIN_URL, SITE_URL, X_URL } from "@/constants/site"
import { docJsonLd, homeJsonLd, jsonLdHtml } from "../json-ld"

describe("home", () => {
  const [site, code] = homeJsonLd()

  it("names the site, its source and its licence", () => {
    expect(site).toMatchObject({ "@type": "WebSite", url: SITE_URL })
    expect(code).toMatchObject({ "@type": "SoftwareSourceCode", codeRepository: GITHUB_URL, license: "https://opensource.org/licenses/MIT" })
  })

  it("names its author as the portfolio does", () => {
    expect(code!.author).toEqual({
      "@type": "Person",
      name: AUTHOR_NAME,
      url: "https://ily2a.net",
      jobTitle: "Design Engineer",
      sameAs: [LINKEDIN_URL, GITHUB_PROFILE_URL, X_URL],
    })
  })
})

describe("docs pages", () => {
  const pages = DOCS_NAV.flatMap((group) => group.items)

  it.each(pages)("$title is an article at its own address, with the trail to it", ({ title, href }) => {
    const [article, trail] = docJsonLd({ title, description: "…" })
    expect(article).toMatchObject({ "@type": "TechArticle", headline: title, url: `${SITE_URL}${href}` })
    const steps = (trail as { itemListElement: { position: number; item?: string }[] }).itemListElement
    expect(steps.map((step) => step.position)).toEqual(steps.map((_, index) => index + 1))
    expect(steps.at(-1)!.item).toBe(`${SITE_URL}${href}`)
  })
})

it("can't close its script tag early", () => {
  expect(jsonLdHtml({ headline: "</script><script>alert(1)</script>" })).not.toContain("<")
})
