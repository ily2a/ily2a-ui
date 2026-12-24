"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { usePlatform } from "@/components/docs/use-platform"
import { docsNav, webHref, type Platform } from "@/constants/swift"
import { cn } from "@/lib/utils"
import { Button } from "@/registry/button/button"
import { Tooltip } from "@/registry/tooltip/tooltip"

interface Neighbour {
  title: string
  href: string
  group: string
  /** In another group than this page, so the card names it. */
  crosses: boolean
}

type Direction = "previous" | "next"

// In the side nav's order, so a new page slots in by itself.
const pagesFor = (platform: Platform) => docsNav(platform).flatMap((group) => group.items.map(({ title, href }) => ({ title, href, group: group.title })))
const PAGES = { web: pagesFor("web"), swift: pagesFor("swift") }

const WORD: Record<Direction, string> = { previous: "Previous", next: "Next" }

const STROKE = { "aria-hidden": true, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" } as const

// Hugeicons arrow-left-01 and -right-01 on the buttons, -02 on the cards.
const CHEVRON: Record<Direction, string> = {
  previous: "M15 6L9 12.0001L15 18",
  next: "M9.00005 6L15 12L9 18",
}
const ARROW: Record<Direction, string[]> = {
  previous: ["M5.5 12L19 12", "M11 18L5 12L11 6"],
  next: ["M18.5 11.9995L5 11.9995", "M13 17.9995L19 11.9995L13 5.99951"],
}

function useNeighbours(): Partial<Record<Direction, Neighbour>> {
  const pathname = webHref(usePathname())
  const [platform] = usePlatform()
  const isHere = (page: { href: string }) => webHref(page.href) === pathname
  // A component the SwiftUI list doesn't have keeps its place in the web's.
  const pages = PAGES[platform].some(isHere) ? PAGES[platform] : PAGES.web
  const at = pages.findIndex(isHere)
  const here = pages[at]
  if (!here) return {}
  const near = (page: (typeof PAGES.web)[number] | undefined) => page && { ...page, crosses: page.group !== here.group }
  return { previous: near(pages[at - 1]), next: near(pages[at + 1]) }
}

/** The page before and after this one, as two arrows. The tooltip is each one's name. */
export function PagerArrows() {
  const neighbours = useNeighbours()
  const directions = (["previous", "next"] as const).filter((direction) => neighbours[direction])
  if (!directions.length) return null
  return (
    <div className="flex shrink-0 gap-2">
      {directions.map((direction) => {
        const page = neighbours[direction] as Neighbour
        return (
          <Tooltip key={direction} label={`${WORD[direction]}: ${page.title}`} type="label">
            <Button variant="glass" size="icon-sm" render={<Link href={page.href} />}>
              <svg {...STROKE} className="size-5 rtl:-scale-x-100"><path d={CHEVRON[direction]} /></svg>
            </Button>
          </Tooltip>
        )
      })}
    </div>
  )
}

/** The page before and after this one, as two cards at the end of it. */
export function PagerCards() {
  const { previous, next } = useNeighbours()
  if (!previous && !next) return null
  return (
    <nav aria-label="Previous and next page" className="grid gap-3 tab:grid-cols-2">
      {previous && <PagerCard page={previous} direction="previous" />}
      {next && <PagerCard page={next} direction="next" />}
    </nav>
  )
}

function PagerCard({ page, direction }: { page: Neighbour; direction: Direction }) {
  const next = direction === "next"
  const arrow = (
    <svg {...STROKE} className="size-4 shrink-0 rtl:-scale-x-100">
      {ARROW[direction].map((d) => <path key={d} d={d} />)}
    </svg>
  )
  return (
    <Link
      href={page.href}
      className={cn(
        "flex flex-col gap-1.5 rounded-card border border-glass-border bg-glass-bg p-6 transition-colors mouse:hover:border-border-hover",
        next && "items-end text-end tab:col-start-2",
      )}
    >
      <span className="flex items-center gap-1.5 text-caption text-muted-foreground">
        {!next && arrow}
        {WORD[direction]}
        {/* Out of its group: the group's name, after a dot that screen readers hear as a pause. */}
        {page.crosses && (
          <>
            <span aria-hidden="true">·</span>
            <span className="sr-only">, </span>
            {page.group}
          </>
        )}
        {next && arrow}
      </span>
      <span className="sr-only">: </span>
      <span className="heading-article text-foreground">{page.title}</span>
    </Link>
  )
}
