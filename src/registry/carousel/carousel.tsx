"use client"

import {
  Carousel as SdkCarousel,
  CarouselContent,
  CarouselIndicator,
  CarouselIndicatorGroup,
  CarouselItem,
  CarouselNext,
  CarouselPlayToggle,
  CarouselPrevious,
  CarouselViewport,
} from "@ui-sdk/react/carousel"
import { Children, isValidElement, useLayoutEffect, useRef, type ComponentProps, type CSSProperties, type ReactNode } from "react"
import { cn } from "@/lib/utils"

const STROKE = { "aria-hidden": true, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" } as const
const EASE = "duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"

const BUTTON = [
  "group/step inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-(--glass-border) bg-(--glass-bg) text-muted-foreground select-none",
  "transition-colors focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ring",
  "[@media(any-hover:hover)_and_(any-pointer:fine)]:not-data-[disabled]:hover:text-foreground",
  "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
  EASE,
].join(" ")
// The arrow leans the way it goes, like Pagination's.
const ARROW = cn("size-5 transition-[translate] rtl:-scale-x-100", EASE)

// More dots than this say nothing, so a count takes their place.
const MAX_DOTS = 8

export type CarouselPerView = 1 | 2 | 3 | 4

// Fewer where there's no room: it's the carousel's own width that counts.
const views: Record<CarouselPerView, string> = {
  1: "[--per-view:1]",
  2: "[--per-view:1] @md:[--per-view:2]",
  3: "[--per-view:1] @md:[--per-view:2] @3xl:[--per-view:3]",
  4: "[--per-view:1] @md:[--per-view:2] @3xl:[--per-view:3] @5xl:[--per-view:4]",
}

/**
 * Where the slides are between two pages, from 0, on every frame of a swipe or a press.
 * UI SDK writes each slide's distance from its page's rest; the marker reads it without rendering anything.
 */
function useMarker(page: number) {
  const ref = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => {
    const marker = ref.current
    const root = marker?.closest<HTMLElement>("[data-slot=carousel]")
    if (!marker || !root) return
    const place = () => {
      const dots = root.querySelectorAll("[data-slot=carousel-indicator]:not([hidden])").length
      const slides = [...root.querySelectorAll<HTMLElement>("[data-slot=carousel-item]")]
      const off = slides.slice(0, dots).map((slide) => Number(slide.style.getPropertyValue("--carousel-item-progress") || NaN))
      // The page being left is between 0 and -1. The last one doesn't go further, unless it loops.
      const from = off.findIndex((value) => value <= 0 && value > -1)
      marker.style.setProperty("--at", String(from < 0 ? page - 1 : from - off[from]!))
    }
    place()
    const moves = new MutationObserver(place)
    moves.observe(root, { subtree: true, attributeFilter: ["style", "hidden"] })
    return () => moves.disconnect()
  }, [page])
  return ref
}

function Dots({ count, page, loop, playing, label, pageLabel }: {
  count: number
  page: number
  loop?: boolean
  playing: boolean
  label: string
  pageLabel: (page: number, pageCount: number) => string
}) {
  const ref = useMarker(page)
  const pill = cn(
    "absolute inset-y-0 start-0.5 my-auto h-1.5 w-5 overflow-hidden rounded-full bg-(--carousel-marker) forced-colors:bg-[GrayText]",
    "translate-x-[calc(var(--at,0)*--spacing(6))] rtl:translate-x-[calc(var(--at,0)*--spacing(-6))]",
  )
  const fill = (
    <span
      key={page}
      className={cn("block size-full rounded-full bg-primary forced-colors:bg-[Highlight]", playing && "origin-left animate-[carousel-fill_var(--carousel-interval)_linear_both] in-data-paused:[animation-play-state:paused] rtl:origin-right")}
    />
  )
  return (
    <div className="relative">
      <CarouselIndicatorGroup aria-label={label} className="flex">
        {Array.from({ length: count }, (_, index) => (
          <CarouselIndicator
            key={index}
            page={index + 1}
            aria-label={pageLabel(index + 1, count)}
            className="group/dot flex size-6 cursor-pointer items-center justify-center rounded-sm outline-none focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring [&[hidden]]:hidden"
          >
            <span
              className={cn(
                "size-1.5 rounded-full bg-muted-foreground transition-opacity forced-colors:bg-[CanvasText]! [@media(any-hover:hover)_and_(any-pointer:fine)]:group-hover/dot:bg-foreground",
                // The marker covers the current one.
                "group-aria-selected/dot:opacity-0",
                EASE,
              )}
            />
          </CarouselIndicator>
        ))}
      </CarouselIndicatorGroup>
      <span ref={ref} aria-hidden="true" style={{ "--at": page - 1 } as CSSProperties} className="pointer-events-none absolute inset-0 overflow-hidden">
        <span className={pill}>{fill}</span>
        {/* Going round, one leaves past the last dot as the other comes in before the first. */}
        {loop && (
          <span className="absolute inset-0 -translate-x-full rtl:translate-x-full">
            <span className={pill}>{fill}</span>
          </span>
        )}
      </span>
    </div>
  )
}

export type CarouselProps = Omit<ComponentProps<typeof SdkCarousel>, "className" | "children" | "render" | "style" | "orientation" | "slidesPerPage"> & {
  /** The slides. Each child is one. */
  children: ReactNode
  /** How many show at once where there's room for them. A narrow carousel shows fewer. */
  perView?: CarouselPerView
  previousLabel?: string
  nextLabel?: string
  playLabel?: string
  pauseLabel?: string
  /** Names the row of dots. */
  dotsLabel?: string
  /** Names each dot, and is written out in place of the dots when there are many. */
  pageLabel?: (page: number, pageCount: number) => string
  className?: string
}

/** Slides you swipe, drag or step through, with a marker that follows your finger. Name it with aria-label. */
export function Carousel({
  children,
  perView = 1,
  loop,
  previousLabel = "Previous slide",
  nextLabel = "Next slide",
  playLabel = "Play",
  pauseLabel = "Pause",
  dotsLabel = "Choose a slide",
  pageLabel = (page, pageCount) => `${page} of ${pageCount}`,
  className,
  ...props
}: CarouselProps) {
  const slides = Children.toArray(children)
  const plays = props.defaultPlaying !== undefined || props.playing !== undefined
  return (
    <SdkCarousel {...props} loop={loop} className={cn("@container flex w-full flex-col gap-4", className)}>
      {({ page, pageCount, playing }) => (
        <>
          {/* The padding is room for a focus ring inside a slide, which the edge would cut. */}
          <CarouselViewport className="-m-1.5 scroll-p-1.5 rounded-xl p-1.5 [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-ring data-dragging:cursor-grabbing">
            <CarouselContent className={cn("gap-4", views[perView])}>
              {slides.map((slide, index) => (
                // Children.toArray gives each child a key of its own.
                <CarouselItem key={isValidElement(slide) ? slide.key : index} className="min-w-0 basis-[calc((100%-(var(--per-view)-1)*--spacing(4))/var(--per-view))]">
                  {slide}
                </CarouselItem>
              ))}
            </CarouselContent>
          </CarouselViewport>
          {pageCount !== 1 && (
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
              {(pageCount ?? slides.length) > MAX_DOTS ? (
                // Each slide already says which it is.
                <span aria-hidden="true" className="text-sm leading-[1.4] font-medium text-muted-foreground tabular-nums">{pageLabel(page, pageCount ?? slides.length)}</span>
              ) : (
                <Dots count={pageCount ?? slides.length} page={page} loop={loop} playing={playing} label={dotsLabel} pageLabel={pageLabel} />
              )}
              <div className="ms-auto flex gap-2">
                {plays && (
                  <CarouselPlayToggle aria-label={playing ? pauseLabel : playLabel} className={BUTTON}>
                    {/* Hugeicons pause and play. */}
                    <svg {...STROKE} className="size-5">
                      {playing ? (
                        <path d="M4 7C4 5.58579 4 4.87868 4.43934 4.43934C4.87868 4 5.58579 4 7 4C8.41421 4 9.12132 4 9.56066 4.43934C10 4.87868 10 5.58579 10 7V17C10 18.4142 10 19.1213 9.56066 19.5607C9.12132 20 8.41421 20 7 20C5.58579 20 4.87868 20 4.43934 19.5607C4 19.1213 4 18.4142 4 17V7ZM14 7C14 5.58579 14 4.87868 14.4393 4.43934C14.8787 4 15.5858 4 17 4C18.4142 4 19.1213 4 19.5607 4.43934C20 4.87868 20 5.58579 20 7V17C20 18.4142 20 19.1213 19.5607 19.5607C19.1213 20 18.4142 20 17 20C15.5858 20 14.8787 20 14.4393 19.5607C14 19.1213 14 18.4142 14 17V7Z" />
                      ) : (
                        <path d="M18.8906 12.846C18.5371 14.189 16.8667 15.138 13.5257 17.0361C10.296 18.8709 8.6812 19.7884 7.37983 19.4196C6.8418 19.2671 6.35159 18.9776 5.95624 18.5787C5 17.6139 5 15.7426 5 12C5 8.2574 5 6.3861 5.95624 5.42132C6.35159 5.02245 6.8418 4.73288 7.37983 4.58042C8.6812 4.21165 10.296 5.12907 13.5257 6.96393C16.8667 8.86197 18.5371 9.811 18.8906 11.154C19.0365 11.7084 19.0365 12.2916 18.8906 12.846Z" />
                      )}
                    </svg>
                  </CarouselPlayToggle>
                )}
                <CarouselPrevious aria-label={previousLabel} className={BUTTON}>
                  {/* Hugeicons arrow-left-01 and -right-01. */}
                  <svg {...STROKE} className={cn(ARROW, "motion-safe:group-not-data-[disabled]/step:group-active/step:-translate-x-0.5 motion-safe:rtl:group-not-data-[disabled]/step:group-active/step:translate-x-0.5")}>
                    <path d="M15 6C15 6 9.00001 10.4189 9 12C8.99999 13.5812 15 18 15 18" />
                  </svg>
                </CarouselPrevious>
                <CarouselNext aria-label={nextLabel} className={BUTTON}>
                  <svg {...STROKE} className={cn(ARROW, "motion-safe:group-not-data-[disabled]/step:group-active/step:translate-x-0.5 motion-safe:rtl:group-not-data-[disabled]/step:group-active/step:-translate-x-0.5")}>
                    <path d="M9.00005 6C9.00005 6 15 10.4189 15 12C15 13.5812 9 18 9 18" />
                  </svg>
                </CarouselNext>
              </div>
            </div>
          )}
        </>
      )}
    </SdkCarousel>
  )
}
