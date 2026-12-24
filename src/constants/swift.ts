import { DOCS_NAV, type DocsNavItem } from "./docs"

/** The components with a SwiftUI version: the web page's address, and that page's own with /swiftui after it. */
export const SWIFT_PAGES = [
  "/docs/components/accordion",
  "/docs/components/activity-grid",
  "/docs/components/alert",
  "/docs/components/alert-dialog",
  "/docs/components/attachment",
  "/docs/components/avatar",
  "/docs/components/badge",
  "/docs/components/button",
  "/docs/components/calendar",
  "/docs/components/card-stack",
  "/docs/components/carousel",
  "/docs/components/chart",
  "/docs/components/checkbox",
  "/docs/components/code-block",
  "/docs/components/color-picker",
  "/docs/components/combobox",
  "/docs/components/compare",
  "/docs/components/conversation",
  "/docs/components/date-picker",
  "/docs/components/dialog",
  "/docs/components/dropdown-menu",
  "/docs/components/empty",
  "/docs/components/file-upload",
  "/docs/components/hold-button",
  "/docs/components/image-cropper",
  "/docs/components/image-zoom",
  "/docs/components/input",
  "/docs/components/item",
  "/docs/components/loading",
  "/docs/components/marker",
  "/docs/components/mention-input",
  "/docs/components/message",
  "/docs/components/meter",
  "/docs/components/number-input",
  "/docs/components/otp-input",
  "/docs/components/popover",
  "/docs/components/progress",
  "/docs/components/prompt-input",
  "/docs/components/pull-to-refresh",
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
  "/docs/components/tab-bar",
  "/docs/components/tabs",
  "/docs/components/tag-input",
  "/docs/components/text-reveal",
  "/docs/components/textarea",
  "/docs/components/time-input",
  "/docs/components/timeline",
  "/docs/components/toast",
  "/docs/components/toggle",
  "/docs/components/trace",
  "/docs/components/voice-input",
]

/** Components with no web version, by the group they're listed in. Their only page is the SwiftUI one. */
export const SWIFT_ONLY: Record<string, DocsNavItem[]> = {
  Actions: [{ title: "Hold to confirm", href: "/docs/components/hold-button", keywords: ["long press", "delete", "destructive", "press and hold", "ios"] }],
  Forms: [{ title: "Voice input", href: "/docs/components/voice-input", keywords: ["speech", "dictation", "microphone", "transcribe", "waveform", "ios"] }],
  Navigation: [{ title: "Tab bar", href: "/docs/components/tab-bar", keywords: ["bottom bar", "tabs", "tabview", "floating", "ios"] }],
  Feedback: [{ title: "Pull to refresh", href: "/docs/components/pull-to-refresh", keywords: ["refreshable", "reload", "swipe down", "ios"] }],
  Content: [
    { title: "Compare", href: "/docs/components/compare", keywords: ["before and after", "image comparison", "slider", "ios"] },
    { title: "Card stack", href: "/docs/components/card-stack", keywords: ["swipe", "deck", "cards", "pile", "ios"] },
    { title: "Activity grid", href: "/docs/components/activity-grid", keywords: ["heatmap", "contributions", "habit", "streak", "calendar", "ios"] },
  ],
}

const ONLY = Object.values(SWIFT_ONLY).flat().map(({ href }) => href)

/** Whether a component, by its web address, has no web page. */
export const isSwiftOnly = (web: string) => ONLY.includes(web)

/** Their addresses as people guess them, without /swiftui or without /components, and where they go. */
export const SWIFT_REDIRECTS = ONLY.flatMap((href) => [href, href.replace("/components", "")].map((source) => ({ source, destination: `${href}/swiftui` })))

export type Platform = "web" | "swift"

export const PLATFORMS: { value: Platform; title: string }[] = [
  { value: "web", title: "Web" },
  { value: "swift", title: "SwiftUI" },
]

const SUFFIX = "/swiftui"
const COMPONENTS = "/docs/components/"

/** The introduction's cards, with one platform on: /docs#web, /docs#swiftui. */
export const CARDS_HASH: Record<Platform, string> = { web: "web", swift: "swiftui" }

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
    items: [...group.items, ...(SWIFT_ONLY[group.title] ?? [])]
      .filter(({ href }) => !href.startsWith(COMPONENTS) || SWIFT_PAGES.includes(href))
      .map((item) => ({ ...item, href: platformHref(item.href, platform) })),
  })).filter((group) => group.items.length > 0)
}
