"use client"

import { animate, useReducedMotion, type AnimationPlaybackControls, type Transition } from "motion/react"
import { useEffect, useId, useRef, useState, type MouseEvent } from "react"
import { cn } from "@/lib/utils"

const SCROLL: Transition = { duration: 0.8, ease: [0.32, 0.72, 0, 1] }

export interface TocItem {
  /** The id of the heading or section it points at. */
  id: string
  title: string
  /** 3 indents it, under the item above. */
  level?: 2 | 3
}

export interface TableOfContentsProps {
  items: TocItem[]
  /** The title over the list, which also names it for screen readers. */
  label?: string
  /** Px from the top of the window: a section is current once its top passes it. Keep it above your scroll-margin. */
  offset?: number
  className?: string
}

export function TableOfContents({ items, label = "On this page", offset = 96, className }: TableOfContentsProps) {
  const titleId = useId()
  const reduced = useReducedMotion()
  const [active, setActive] = useState<string | null>(null)
  const scroll = useRef<AnimationPlaybackControls | null>(null)
  // A clicked item stays current until the reader moves the page, so neither
  // the scroll on the way nor a last section too short to reach the top hands
  // it to a neighbour.
  const clicked = useRef(false)

  useEffect(() => {
    let frame = 0
    const update = () => {
      if (frame || clicked.current) return
      frame = requestAnimationFrame(() => {
        frame = 0
        // At the very bottom the last sections can't reach the line, so the
        // lowest one in the top half of the window is current.
        const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2
        const line = atBottom ? window.innerHeight / 2 : offset
        let current: string | null = null
        for (const { id } of items) {
          const section = document.getElementById(id)
          if (section && section.getBoundingClientRect().top <= line) current = id
        }
        setActive(current)
      })
    }
    const release = () => {
      clicked.current = false
      scroll.current?.stop()
    }
    update()
    const passive = { passive: true }
    window.addEventListener("scroll", update, passive)
    window.addEventListener("resize", update, passive)
    window.addEventListener("wheel", release, passive)
    window.addEventListener("touchstart", release, passive)
    window.addEventListener("pointerdown", release, passive)
    window.addEventListener("keydown", release)
    return () => {
      window.removeEventListener("scroll", update)
      window.removeEventListener("resize", update)
      window.removeEventListener("wheel", release)
      window.removeEventListener("touchstart", release)
      window.removeEventListener("pointerdown", release)
      window.removeEventListener("keydown", release)
      cancelAnimationFrame(frame)
      scroll.current?.stop()
    }
  }, [items, offset])

  const go = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const section = document.getElementById(id)
    if (!section) return
    event.preventDefault()
    clicked.current = true
    setActive(id)
    // The rest of what the native jump does: the #hash, and focus, so the next
    // Tab and screen readers carry on from the section.
    window.history.replaceState(null, "", `#${id}`)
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

  if (!items.length) return null

  return (
    <nav aria-labelledby={titleId} className={cn("flex flex-col gap-3", className)}>
      <p id={titleId} className="text-[11px] leading-[1.5] font-medium tracking-[0.07em] text-muted-foreground uppercase">
        {label}
      </p>
      <ul role="list">
        {items.map(({ id, title, level = 2 }) => (
          <li key={id}>
            <a
              href={`#${id}`}
              onClick={(event) => go(event, id)}
              aria-current={active === id ? "location" : undefined}
              // No transition: a pointer sweeping down the list shouldn't leave a trail.
              className={cn(
                "block border-l border-(--glass-border) py-1.25 text-sm leading-[1.4] font-medium tracking-[-0.01em] text-muted-foreground no-underline",
                "[@media(any-hover:hover)_and_(any-pointer:fine)]:hover:border-(--border-hover) [@media(any-hover:hover)_and_(any-pointer:fine)]:hover:text-foreground",
                "aria-[current=location]:border-primary aria-[current=location]:text-foreground forced-colors:aria-[current=location]:border-[Highlight]",
                "focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-ring",
                level === 3 ? "pl-6" : "pl-3",
              )}
            >
              {title}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
