"use client"

import { animate, motion, useReducedMotion, type AnimationPlaybackControls, type Transition } from "motion/react"
import { useEffect, useRef, useState, useSyncExternalStore, type MouseEvent, type ReactElement, type ReactNode } from "react"
import { Button } from "@/components/ily2a/button"
import { cn } from "@/lib/utils"

const SPRING_NAV: Transition = { type: "spring", stiffness: 120, damping: 20, mass: 1.5 }
const SCROLL: Transition = { duration: 0.8, ease: [0.32, 0.72, 0, 1] }
const HIDDEN_Y = 150
// High Contrast drops the colour that marks the current item, and repaints any border in its own:
// a bar in the system's Highlight marks it there, under icons and words alike.
const CURRENT_IN_HIGH_CONTRAST =
  "forced-colors:aria-[current]:after:absolute forced-colors:aria-[current]:after:inset-x-2 forced-colors:aria-[current]:after:bottom-1 forced-colors:aria-[current]:after:h-0.5 forced-colors:aria-[current]:after:rounded-full forced-colors:aria-[current]:after:bg-[Highlight] forced-colors:aria-[current]:after:forced-color-adjust-none"

// Whether it has slid up already since the page loaded: moving between pages then shows it in place.
let entered = false
const subscribe = () => () => {}

export interface FloatingNavItem {
  label: string
  /** "#work" glides to that section, and has aria-current while it's on screen. Anything else is a plain link. */
  href: string
  /** A 24px icon. On a narrow screen it stands in for the label. */
  icon?: ReactNode
  /** The element to render, like a router link: <Link href="/about" />. */
  render?: ReactElement<Record<string, unknown>>
}

export interface FloatingNavProps {
  items: FloatingNavItem[]
  /** Before the items, like your logo. */
  start?: ReactNode
  /** After the items, like a Contact button. It takes the room that's left on a narrow screen. */
  end?: ReactNode
  /** The current item's href. Leave it out and the "#" items follow the page. */
  current?: string
  /** Seconds before it slides up, like after a hero's intro. */
  delay?: number
  /** false renders it in place, with no entrance. */
  floating?: boolean
  "aria-label"?: string
  className?: string
}

// The section that crosses the middle of the window.
function useCurrentSection(items: FloatingNavItem[], off: boolean) {
  const [current, setCurrent] = useState<string | null>(null)
  const hashes = items.map((item) => item.href).filter((href) => href.startsWith("#") && href.length > 1).join(" ")
  useEffect(() => {
    if (off || !hashes) return
    let frame = 0
    const update = () => {
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        const middle = window.innerHeight / 2
        const inView = hashes.split(" ").find((href) => {
          const box = document.getElementById(href.slice(1))?.getBoundingClientRect()
          return box && box.top <= middle && box.bottom > middle
        })
        setCurrent(inView ?? null)
      })
    }
    update()
    window.addEventListener("scroll", update, { passive: true })
    window.addEventListener("resize", update, { passive: true })
    return () => {
      window.removeEventListener("scroll", update)
      window.removeEventListener("resize", update)
      cancelAnimationFrame(frame)
    }
  }, [hashes, off])
  return current
}

function useGlide() {
  const reduced = useReducedMotion()
  const scroll = useRef<AnimationPlaybackControls | null>(null)
  useEffect(() => {
    const stop = () => scroll.current?.stop()
    window.addEventListener("wheel", stop, { passive: true })
    window.addEventListener("touchstart", stop, { passive: true })
    window.addEventListener("keydown", stop)
    return () => {
      stop()
      window.removeEventListener("wheel", stop)
      window.removeEventListener("touchstart", stop)
      window.removeEventListener("keydown", stop)
    }
  }, [])

  return (event: MouseEvent, href: string) => {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const section = href.startsWith("#") ? document.getElementById(href.slice(1)) : null
    if (!section) return
    event.preventDefault()
    window.history.replaceState(null, "", href)
    // Focus goes along, so the next Tab and screen readers carry on from the section.
    if (!section.hasAttribute("tabindex")) {
      section.tabIndex = -1
      section.style.outline = "none"
    }
    section.focus({ preventScroll: true })
    const margin = Number.parseFloat(getComputedStyle(section).scrollMarginTop) || 0
    const top = section.getBoundingClientRect().top + window.scrollY - margin
    const scrollTo = (y: number) => window.scrollTo({ top: y, behavior: "instant" })
    scroll.current?.stop()
    if (reduced) scrollTo(top)
    else scroll.current = animate(window.scrollY, top, { ...SCROLL, onUpdate: scrollTo })
  }
}

export function FloatingNav({
  items,
  start,
  end,
  current: currentProp,
  delay = 0,
  floating = true,
  "aria-label": label = "Main",
  className,
}: FloatingNavProps) {
  const reduced = useReducedMotion()
  const skip = useSyncExternalStore(subscribe, () => entered, () => false)
  const section = useCurrentSection(items, currentProp !== undefined)
  const current = currentProp ?? section
  const glide = useGlide()
  useEffect(() => {
    if (floating) entered = true
  }, [floating])

  const bar = (
    <nav
      aria-label={label}
      className={cn(
        "pointer-events-auto flex h-16 w-full max-w-110 items-center justify-center gap-2 rounded-xl bg-(--surface-glass) px-4 backdrop-blur-[20px] backdrop-saturate-300 @lg:w-fit @lg:max-w-full @lg:gap-4 @lg:px-6",
        "shadow-[inset_0_0_0_1px_var(--glass-border),0_8px_32px_var(--shadow-deep)]",
        className,
      )}
    >
      {start && <div className="flex shrink-0 items-center">{start}</div>}
      <ul role="list" className="flex shrink-0 items-center gap-1 @lg:gap-2">
        {items.map((item) => {
          const isCurrent = current === item.href
          return (
            <li key={item.href}>
              <Button
                variant="ghost"
                render={item.render ?? <a href={item.href} />}
                onClick={(event) => glide(event, item.href)}
                aria-current={isCurrent ? (item.href.startsWith("#") ? "location" : "page") : undefined}
                className={cn(item.icon ? "w-11 px-0 @lg:w-auto @lg:px-3" : "px-3", CURRENT_IN_HIGH_CONTRAST)}
              >
                {({ color, transition }) => (
                  <motion.span
                    initial={false}
                    animate={{ color }}
                    transition={transition}
                    className="inline-flex items-center gap-2"
                  >
                    {item.icon && <span aria-hidden="true" className="inline-flex shrink-0 [&_svg]:size-6">{item.icon}</span>}
                    <span className={item.icon ? "sr-only @lg:not-sr-only" : undefined}>{item.label}</span>
                  </motion.span>
                )}
              </Button>
            </li>
          )
        })}
      </ul>
      {end && <div className="min-w-0 flex-1 @lg:flex-none @max-lg:[&>*]:w-full">{end}</div>}
    </nav>
  )

  if (!floating) return <div className="@container flex w-full justify-center">{bar}</div>

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-6 z-50 @container px-4">
      <motion.div
        className="flex justify-center"
        // Reduced motion changes only the transition: the server can't know about it, so the first render is the same.
        initial={skip ? false : { y: HIDDEN_Y }}
        animate={{ y: 0 }}
        transition={reduced ? { duration: 0 } : { ...SPRING_NAV, delay }}
      >
        {bar}
      </motion.div>
    </div>
  )
}
