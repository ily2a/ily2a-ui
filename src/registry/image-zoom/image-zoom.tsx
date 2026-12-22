"use client"

import { Dialog, DialogBackdrop, DialogClose, DialogContent, DialogTitle, DialogTrigger } from "@ui-sdk/react/dialog"
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react"
import { cn } from "@/lib/utils"

// The room kept clear around the picture, and under it for a caption, in px.
const ROOM = 16
const CAPTION_ROOM = 64

const PICTURE = [
  "relative block shrink-0 overflow-hidden [clip-path:inset(0_0_round_0)] [scale:1] [translate:0_0]",
  "transition-[translate,scale,clip-path] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-data-ending-style/zoom:duration-200",
  // It starts and ends on the small picture, cut to its shape.
  "group-data-starting-style/zoom:[clip-path:inset(var(--zoom-clip)_round_var(--zoom-radius))] group-data-starting-style/zoom:[scale:var(--zoom-scale)] group-data-starting-style/zoom:[translate:var(--zoom-x)_var(--zoom-y)]",
  "group-data-ending-style/zoom:[clip-path:inset(var(--zoom-clip)_round_var(--zoom-radius))] group-data-ending-style/zoom:[scale:var(--zoom-scale)] group-data-ending-style/zoom:[translate:var(--zoom-x)_var(--zoom-y)]",
  // Reduced motion: it fades in place.
  "motion-reduce:transition-opacity motion-reduce:group-data-ending-style/zoom:opacity-0 motion-reduce:group-data-starting-style/zoom:opacity-0",
  "motion-reduce:group-data-starting-style/zoom:[clip-path:inset(0_0_round_0)] motion-reduce:group-data-starting-style/zoom:[scale:1] motion-reduce:group-data-starting-style/zoom:[translate:0_0]",
  "motion-reduce:group-data-ending-style/zoom:[clip-path:inset(0_0_round_0)] motion-reduce:group-data-ending-style/zoom:[scale:1] motion-reduce:group-data-ending-style/zoom:[translate:0_0]",
].join(" ")

// Comes in with the picture, and leaves first.
const BESIDE = "transition-opacity duration-300 group-data-ending-style/zoom:opacity-0 group-data-ending-style/zoom:duration-150 group-data-starting-style/zoom:opacity-0"

interface Zoom {
  src: string
  alt: string
  width: number
  height: number
}

/** The size it opens to: as big as the window allows, in the picture's own shape. */
function fit(img: HTMLImageElement, captioned: boolean, bigger: boolean): Zoom {
  const box = img.getBoundingClientRect()
  const ratio = img.naturalWidth && img.naturalHeight ? img.naturalWidth / img.naturalHeight : box.width / box.height
  const roomHeight = window.innerHeight - ROOM * 2 - (captioned ? CAPTION_ROOM : 0)
  let width = Math.min(document.documentElement.clientWidth - ROOM * 2, roomHeight * ratio)
  // A small file isn't blown up past its own size, unless a bigger one is coming.
  if (!bigger && img.naturalWidth) width = Math.min(width, img.naturalWidth)
  return { src: img.currentSrc || img.src, alt: img.alt, width, height: width / ratio }
}

/** Where it starts and ends: on the small picture, cut to its shape, as object-fit: cover shows it. */
function place(img: HTMLImageElement | null | undefined, el: HTMLElement | null) {
  if (!img || !el) return
  const box = img.getBoundingClientRect()
  // Its layout box, which the move doesn't change. It sits in a layer that covers the window.
  const width = el.offsetWidth
  const height = el.offsetHeight
  const scale = Math.max(box.width / width, box.height / height)
  el.style.setProperty("--zoom-x", `${box.left + box.width / 2 - (el.offsetLeft + width / 2)}px`)
  el.style.setProperty("--zoom-y", `${box.top + box.height / 2 - (el.offsetTop + height / 2)}px`)
  el.style.setProperty("--zoom-scale", `${scale}`)
  el.style.setProperty("--zoom-clip", `${Math.max(0, (height - box.height / scale) / 2)}px ${Math.max(0, (width - box.width / scale) / 2)}px`)
  el.style.setProperty("--zoom-radius", `${parseFloat(getComputedStyle(img).borderTopLeftRadius) / scale || 0}px`)
}

export interface ImageZoomProps {
  /** The picture, an img or next/image. Its alt names the full-screen view. */
  children: ReactNode
  /** A bigger file to show full screen. It fades in over the small one once it has loaded. */
  zoomSrc?: string
  /** A line under the picture, full screen. */
  caption?: ReactNode
  /** Names the close button. */
  closeLabel?: string
  /** On the button around the picture. */
  className?: string
}

/** A picture that opens full screen when you press it, and flies back when you close it. */
export function ImageZoom({ children, zoomSrc, caption, closeLabel = "Close", className }: ImageZoomProps) {
  const trigger = useRef<HTMLButtonElement>(null)
  const picture = useRef<HTMLSpanElement>(null)
  const [open, setOpen] = useState(false)
  const [zoom, setZoom] = useState<Zoom | null>(null)
  const [sharp, setSharp] = useState(false)
  const captioned = caption != null
  const bigger = zoomSrc != null

  const onOpenChange = (next: boolean) => {
    const img = trigger.current?.querySelector("img")
    if (!img) return
    if (next) {
      setSharp(false)
      setZoom(fit(img, captioned, bigger))
    } else {
      // Measured again on the way back, in case the window changed meanwhile.
      place(img, picture.current)
    }
    setOpen(next)
  }

  // Before the first frame, while it still has its starting style.
  useLayoutEffect(() => {
    if (open) place(trigger.current?.querySelector("img"), picture.current)
  }, [open])

  // A resize while it's open sets the new size at once: a window resize never animates.
  useEffect(() => {
    if (!open) return
    const onResize = () => {
      const img = trigger.current?.querySelector("img")
      if (img) setZoom(fit(img, captioned, bigger))
    }
    window.addEventListener("resize", onResize)
    return () => window.removeEventListener("resize", onResize)
  }, [open, captioned, bigger])

  return (
    <Dialog open={open} onOpenChange={onOpenChange} onOpenChangeComplete={(done) => !done && setZoom(null)}>
      <DialogTrigger
        ref={trigger}
        className={cn(
          "inline-block max-w-full cursor-zoom-in rounded-xl align-top focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring [&_img]:block",
          // The picture leaves its place while it's full screen, and comes back once it has landed.
          zoom && "[&_img]:opacity-0",
          className,
        )}
      >
        {children}
      </DialogTrigger>
      <DialogBackdrop className="fixed inset-0 bg-(--surface-blur) backdrop-blur-xl transition-opacity duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] data-ending-style:opacity-0 data-ending-style:duration-200 data-starting-style:opacity-0" />
      <DialogContent
        onClick={() => onOpenChange(false)}
        className="group/zoom fixed inset-0 m-0 flex size-full max-h-none max-w-none cursor-zoom-out flex-col items-center justify-center gap-4 overflow-hidden bg-transparent p-4 outline-none"
      >
        <DialogTitle className="sr-only">{zoom?.alt || "Picture"}</DialogTitle>
        {zoom && (
          <span ref={picture} data-slot="image-zoom-picture" style={{ width: zoom.width, height: zoom.height }} className={PICTURE}>
            {/* eslint-disable-next-line @next/next/no-img-element -- the file the small picture already loaded */}
            <img src={zoom.src} alt="" className="size-full object-cover" />
            {zoomSrc && (
              // eslint-disable-next-line @next/next/no-img-element -- a file you name, at its own size
              <img
                src={zoomSrc}
                alt=""
                onLoad={() => setSharp(true)}
                className={cn("absolute inset-0 size-full object-cover transition-opacity duration-300 motion-reduce:transition-none", !sharp && "opacity-0")}
              />
            )}
          </span>
        )}
        {caption && <p className={cn("max-w-prose text-center text-sm leading-normal text-pretty text-muted-foreground", BESIDE)}>{caption}</p>}
        <DialogClose
          aria-label={closeLabel}
          onClick={(event) => event.stopPropagation()}
          className={cn(
            "absolute end-3 top-3 grid size-11 cursor-pointer place-items-center rounded-md bg-(--surface-blur) text-muted-foreground outline-none backdrop-blur-xl active:scale-95",
            BESIDE,
            "transition-[color,scale,opacity] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring motion-reduce:active:scale-100 [@media(any-hover:hover)_and_(any-pointer:fine)]:hover:text-foreground",
          )}
        >
          {/* Hugeicons cancel-01. */}
          <svg aria-hidden="true" viewBox="0 0 24 24" width={20} height={20} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 5L5 19M5 5L19 19" />
          </svg>
        </DialogClose>
      </DialogContent>
    </Dialog>
  )
}
