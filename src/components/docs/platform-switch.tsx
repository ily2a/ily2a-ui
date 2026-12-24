"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { usePlatform } from "@/components/docs/use-platform"
import { isSwiftOnly, platformHref, PLATFORMS, SWIFT_PAGES, webHref, type Platform } from "@/constants/swift"
import { Tabs, TabsList, TabsTab } from "@/registry/tabs/tabs"

/** Where the last switch on screen stood, and on which component. */
let last: { web: string; platform: Platform } | null = null

/** The side to show. Each side is a page with a switch of its own, so a new one starts where the old one stood, and slides across. */
function useSide(web: string, platform: Platform) {
  const [side, setSide] = useState(() => (last?.web === web ? last.platform : platform))
  useEffect(() => {
    last = { web, platform }
    const frame = requestAnimationFrame(() => setSide(platform))
    return () => cancelAnimationFrame(frame)
  }, [web, platform])
  return side
}

/** The same component for the web or for iOS: two pages. Nothing where there's only one of them. */
export function PlatformSwitch() {
  const pathname = usePathname()
  const web = webHref(pathname)
  const side = useSide(web, pathname === web ? "web" : "swift")
  if (!SWIFT_PAGES.includes(web) || isSwiftOnly(web)) return null
  return (
    // Each opens a page, so the arrow keys only move the focus: Enter picks.
    <Tabs value={side} activation="manual">
      <TabsList aria-label="Platform">
        {PLATFORMS.map(({ value, title }) => (
          <TabsTab key={value} value={value} render={<Link href={platformHref(web, value)} />}>
            {title}
          </TabsTab>
        ))}
      </TabsList>
    </Tabs>
  )
}

/** Which components the docs list: the web's, or only the ones made for SwiftUI. On a component that has both, it opens the other one too. */
export function PlatformFilter({ className }: { className?: string }) {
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
    <Tabs value={platform} onValueChange={(next) => choose(next as Platform)} activation="manual" className={className}>
      <TabsList aria-label="Show components for" className="w-full">
        {PLATFORMS.map(({ value, title }) => (
          <TabsTab key={value} value={value} className="flex-1">
            {title}
          </TabsTab>
        ))}
      </TabsList>
    </Tabs>
  )
}
