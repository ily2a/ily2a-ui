/** The components with a SwiftUI version: the web page's address, and that page's own with /swiftui after it. */
export const SWIFT_PAGES = ["/docs/components/button"]

const SUFFIX = "/swiftui"

export const swiftHref = (href: string) => `${href}${SUFFIX}`

/** The web page a SwiftUI page belongs to. Any other address comes back as it is. */
export const webHref = (pathname: string) => (pathname.endsWith(SUFFIX) ? pathname.slice(0, -SUFFIX.length) : pathname)
