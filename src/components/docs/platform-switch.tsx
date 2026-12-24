"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { usePlatform } from "@/components/docs/use-platform"
import { isSwiftOnly, platformHref, PLATFORMS, SWIFT_PAGES, webHref, type Platform } from "@/constants/swift"

// The look of the portfolio's Web / Mobile switch.
const TRACK = "grid grid-cols-2 rounded-control border border-glass-border bg-glass-bg p-0.5"
// No cn on these: it takes text-caption for a colour, and drops it.
const OPTION =
  "inline-flex min-w-16 cursor-pointer items-center justify-center rounded-thumb px-3 py-1.5 text-caption text-muted-foreground transition-colors mouse:hover:text-foreground data-[active]:bg-switch-thumb data-[active]:text-foreground data-[active]:shadow-thumb forced-colors:data-[active]:bg-[Highlight] forced-colors:data-[active]:text-[HighlightText]! forced-colors:data-[active]:forced-color-adjust-none"

/** The same component for the web or for iOS: two pages. Nothing where there's only one of them. */
export function PlatformSwitch() {
  const pathname = usePathname()
  const web = webHref(pathname)
  if (!SWIFT_PAGES.includes(web) || isSwiftOnly(web)) return null
  return (
    <nav aria-label="Platform" className={`${TRACK} w-fit`}>
      {PLATFORMS.map(({ value, title }) => {
        const href = platformHref(web, value)
        const active = pathname === href
        return (
          <Link key={value} href={href} aria-current={active ? "page" : undefined} data-active={active ? "" : undefined} className={OPTION}>
            {title}
          </Link>
        )
      })}
    </nav>
  )
}

/** Which components the docs list: the web's, or only the ones made for SwiftUI. On a component that has both, it opens the other one too. */
export function PlatformFilter({ className = "" }: { className?: string }) {
  const [platform, pick] = usePlatform()
  const web = webHref(usePathname())
  const router = useRouter()
  const choose = (next: Platform) => {
    if (next === platform) return
    pick(next)
    // One made only for iOS has no page to go to: the introduction has the web's list.
    if (isSwiftOnly(web)) router.push("/docs")
    else if (SWIFT_PAGES.includes(web)) router.push(platformHref(web, next))
  }
  return (
    <div role="group" aria-label="Show components for" className={`${TRACK} ${className}`}>
      {PLATFORMS.map(({ value, title }) => (
        <button
          key={value}
          type="button"
          aria-pressed={platform === value}
          data-active={platform === value ? "" : undefined}
          onClick={() => choose(value)}
          className={OPTION}
        >
          {title}
        </button>
      ))}
    </div>
  )
}
