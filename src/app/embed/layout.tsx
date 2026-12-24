import type { Metadata } from "next"
import type { ReactNode } from "react"

// Demos the portfolio's case study shows in a frame (ily2a.net/craft/ily2a-ui).
// next.config.ts lets it, and only it, frame these pages. Each one fills its
// frame and never scrolls, so the wheel keeps moving the page around it. The
// frames are 960×600 and 375×812; ios is only the second.
export const metadata: Metadata = { robots: { index: false } }

export default function EmbedLayout({ children }: { children: ReactNode }) {
  return <main className="flex h-svh flex-col overflow-hidden">{children}</main>
}
