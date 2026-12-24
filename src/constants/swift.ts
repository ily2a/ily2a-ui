import { DOCS_NAV } from "@/constants/docs"

/** The components with a SwiftUI version: the web page's address, and that page's own with /swiftui after it. */
export const SWIFT_PAGES = [
  "/docs/components/accordion",
  "/docs/components/alert",
  "/docs/components/alert-dialog",
  "/docs/components/attachment",
  "/docs/components/avatar",
  "/docs/components/badge",
  "/docs/components/button",
  "/docs/components/calendar",
  "/docs/components/carousel",
  "/docs/components/checkbox",
  "/docs/components/code-block",
  "/docs/components/combobox",
  "/docs/components/conversation",
  "/docs/components/date-picker",
  "/docs/components/dialog",
  "/docs/components/image-cropper",
  "/docs/components/image-zoom",
  "/docs/components/input",
  "/docs/components/loading",
  "/docs/components/mention-input",
  "/docs/components/message",
  "/docs/components/number-input",
  "/docs/components/otp-input",
  "/docs/components/progress",
  "/docs/components/prompt-input",
  "/docs/components/questionnaire",
  "/docs/components/radio-group",
  "/docs/components/rating",
  "/docs/components/search-bar",
  "/docs/components/select",
  "/docs/components/shimmer",
  "/docs/components/slider",
  "/docs/components/sortable-list",
  "/docs/components/steps",
  "/docs/components/switch",
  "/docs/components/tabs",
  "/docs/components/tag-input",
  "/docs/components/text-reveal",
  "/docs/components/textarea",
  "/docs/components/timeline",
  "/docs/components/toast",
  "/docs/components/toggle",
  "/docs/components/trace",
]

export type Platform = "web" | "swift"

export const PLATFORMS: { value: Platform; title: string }[] = [
  { value: "web", title: "Web" },
  { value: "swift", title: "SwiftUI" },
]

const SUFFIX = "/swiftui"
const COMPONENTS = "/docs/components/"

export const swiftHref = (href: string) => `${href}${SUFFIX}`

/** The web page a SwiftUI page belongs to. Any other address comes back as it is. */
export const webHref = (pathname: string) => (pathname.endsWith(SUFFIX) ? pathname.slice(0, -SUFFIX.length) : pathname)

/** The version a page is about. A page for both, like Installation, has none. */
export function pagePlatform(pathname: string): Platform | undefined {
  if (!pathname.startsWith(COMPONENTS)) return undefined
  return webHref(pathname) === pathname ? "web" : "swift"
}

/** A page's address on a platform. Without a SwiftUI version, it's the web's. */
export const platformHref = (web: string, platform: Platform) => (platform === "swift" && SWIFT_PAGES.includes(web) ? swiftHref(web) : web)

/** The docs' pages for one platform: with SwiftUI, only the components that have it. */
export function docsNav(platform: Platform) {
  if (platform === "web") return DOCS_NAV
  return DOCS_NAV.map((group) => ({
    ...group,
    items: group.items
      .filter(({ href }) => !href.startsWith(COMPONENTS) || SWIFT_PAGES.includes(href))
      .map((item) => ({ ...item, href: platformHref(item.href, platform) })),
  })).filter((group) => group.items.length > 0)
}
