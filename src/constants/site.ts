export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://ui.ily2a.net"
export const SITE_NAME = "ily2a/ui"
export const SITE_DESCRIPTION = "React components from ily2a.net, installed with the shadcn CLI."
/** Where `npx shadcn add` fetches items from: public/r/<name>.json, written by `shadcn build`. */
export const REGISTRY_URL = `${SITE_URL}/r`
