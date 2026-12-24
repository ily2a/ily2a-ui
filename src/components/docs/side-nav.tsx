"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useRef } from "react"
import { DOCS_NAV } from "@/constants/docs"
import { webHref } from "@/constants/swift"
import { cn } from "@/lib/utils"

export function SideNav({ onNavigate }: { onNavigate?: () => void }) {
  // A SwiftUI page is its component's, in the menu.
  const pathname = webHref(usePathname())
  const nav = useRef<HTMLElement>(null)

  // The list can be taller than its column: bring the current page into view.
  useEffect(() => {
    const box = nav.current?.parentElement
    const link = nav.current?.querySelector<HTMLElement>("[aria-current=page]")
    if (!box || !link || box.scrollHeight <= box.clientHeight) return
    const top = link.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop
    if (top < box.scrollTop || top > box.scrollTop + box.clientHeight - 80) box.scrollTop = top - box.clientHeight / 2
  }, [pathname])

  return (
    <nav ref={nav} aria-label="Docs" className="flex flex-col gap-8">
      {DOCS_NAV.map((group) => (
        <div key={group.title} className="flex flex-col gap-3">
          <h2 className="text-eyebrow text-muted-foreground">{group.title}</h2>
          <ul role="list">
            {group.items.map(({ title, href }) => (
              <li key={title}>
                <Link
                  href={href}
                  onClick={onNavigate}
                  aria-current={pathname === href ? "page" : undefined}
                  className={cn(
                    "block border-l py-1.25 pl-3 text-toc",
                    "border-glass-border text-muted-foreground transition-colors mouse:hover:text-foreground",
                    "aria-[current=page]:border-border-hover aria-[current=page]:text-foreground forced-colors:aria-[current=page]:border-[Highlight]",
                  )}
                >
                  {title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  )
}
