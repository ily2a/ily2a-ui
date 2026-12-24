"use client"

import { usePathname } from "next/navigation"
import { useCallback, useEffect, useSyncExternalStore } from "react"
import { CARDS_HASH, pagePlatform, PLATFORMS, type Platform } from "@/constants/swift"

/** The last platform picked or visited, and the page it was picked on. */
let choice: { platform: Platform; on: string | null } = { platform: "web", on: null }
const listeners = new Set<() => void>()

function choose(platform: Platform, on: string | null) {
  if (choice.platform === platform && choice.on === on) return
  choice = { platform, on }
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/** Which components the docs show. A component's page decides, until the menu's switch is used on it; the other pages keep the last one. */
export function usePlatform() {
  const pathname = usePathname()
  const own = pagePlatform(pathname)
  const platform = useSyncExternalStore(
    subscribe,
    () => (choice.on === pathname ? choice.platform : (own ?? choice.platform)),
    () => own ?? "web",
  )
  // Leaving for a page that's for both, the choice comes along. A link to one platform's cards picks it.
  useEffect(() => {
    if (choice.on === pathname) return
    const linked = PLATFORMS.find(({ value }) => location.hash === `#${CARDS_HASH[value]}`)?.value
    choose(own ?? linked ?? choice.platform, pathname)
  }, [own, pathname])
  const pick = useCallback((next: Platform) => choose(next, pathname), [pathname])
  return [platform, pick] as const
}
