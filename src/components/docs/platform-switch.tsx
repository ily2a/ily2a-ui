"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { swiftHref, SWIFT_PAGES, webHref } from "@/constants/swift"
import { cn } from "@/lib/utils"

/** The same component for the web or for iOS: two pages, in the look of the Tabs. Nothing where there's no iOS version. */
export function PlatformSwitch() {
  const pathname = usePathname()
  const web = webHref(pathname)
  if (!SWIFT_PAGES.includes(web)) return null
  return (
    <nav aria-label="Platform" className="flex w-fit rounded-control border border-glass-border bg-glass-bg p-0.5">
      {[
        { title: "Web", href: web },
        { title: "SwiftUI", href: swiftHref(web) },
      ].map(({ title, href }) => (
        <Link
          key={href}
          href={href}
          aria-current={pathname === href ? "page" : undefined}
          className={cn(
            "inline-flex min-w-16 items-center justify-center rounded-md px-3 py-1.5 text-sm leading-[1.4] font-medium text-muted-foreground transition-colors mouse:hover:text-foreground",
            "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset focus-visible:forced-colors:-outline-offset-2",
            "aria-[current=page]:bg-(--switch-thumb) aria-[current=page]:text-foreground aria-[current=page]:shadow-[0_1px_2px_var(--shadow-deep)]",
            "forced-colors:aria-[current=page]:bg-[Highlight] forced-colors:aria-[current=page]:text-[HighlightText]! forced-colors:aria-[current=page]:forced-color-adjust-none",
          )}
        >
          {title}
        </Link>
      ))}
    </nav>
  )
}
