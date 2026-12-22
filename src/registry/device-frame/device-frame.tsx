"use client"

import { motion, useAnimate, useReducedMotion, type Transition } from "motion/react"
import { useEffect, useLayoutEffect, useRef, type CSSProperties, type ReactNode } from "react"
import { Button } from "@/components/ily2a/button"
import { cn } from "@/lib/utils"

const EASE_OUT = [0.23, 1, 0.32, 1] as const
const SPRING_SNAP: Transition = { type: "spring", duration: 0.18, bounce: 0 }
const DEVICE_FADE: Transition = { duration: 0.35, ease: EASE_OUT }
const FULLSCREEN_FADE: Transition = { duration: 0.2, ease: EASE_OUT }

export type Device = "phone" | "browser"
export interface DeviceScreen {
  width: number
  height: number
}

const SCREENS: Record<Device, DeviceScreen> = {
  phone: { width: 393, height: 852 },
  browser: { width: 1440, height: 1024 },
}

// What each frame adds around its screen, in px. The phone: 10px of bezel and
// a 1px border each side. The browser: a 1px border and its 40px address bar.
const CHROME: Record<Device, { w: number; h: number }> = {
  phone: { w: 22, h: 22 },
  browser: { w: 2, h: 42 },
}

// Full screen keeps the close button's row (8 + 44 + 8px) and 8px below.
const FULLSCREEN_ROOM = 68

// The height follows the width through the screen's ratio, so capping the
// width keeps the whole frame in view. svh, so it doesn't rescale as a phone
// browser's bars come and go; the page can't scroll in full screen, so dvh there.
function frameWidth(device: Device, { width, height }: DeviceScreen, room: number) {
  const { w, h } = CHROME[device]
  const fit = `calc((100svh - ${room + h}px) * ${width / height} + ${w}px)`
  return device === "phone" ? `max(220px, min(${width + w}px, ${fit}))` : `max(360px, ${fit})`
}
const fullscreenWidth = ({ width, height }: DeviceScreen) =>
  `min(100%, calc((100dvh - ${FULLSCREEN_ROOM}px) * ${width / height}))`

/** A fixed-size screen, scaled to the width of its box. */
function ScaledScreen({ screen, className, children }: { screen: DeviceScreen; className?: string; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null)
  const content = useRef<HTMLDivElement>(null)

  // Written straight to the DOM, so resizing never re-renders what's inside,
  // and a new device is at the right scale before the browser paints.
  useLayoutEffect(() => {
    const outer = box.current
    const inner = content.current
    if (!outer || !inner) return
    const fit = (available: number) => {
      inner.style.transform = `scale(${available / screen.width})`
      inner.style.visibility = available > 0 ? "visible" : "hidden"
    }
    fit(Number.parseFloat(getComputedStyle(outer).width) || 0)
    const observer = new ResizeObserver(([entry]) => {
      if (entry) fit(entry.contentRect.width)
    })
    observer.observe(outer)
    return () => observer.disconnect()
  }, [screen.width])

  return (
    <div
      ref={box}
      className={cn("relative w-full overflow-hidden", className)}
      style={{ aspectRatio: `${screen.width} / ${screen.height}` }}
    >
      <div
        ref={content}
        className="invisible absolute top-0 left-0 isolate origin-top-left overflow-hidden"
        style={{ width: screen.width, height: screen.height }}
      >
        {children}
      </div>
    </div>
  )
}

function CloseIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width={20} height={20} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 5L5 19M5 5L19 19" />
    </svg>
  )
}

export interface DeviceFrameProps {
  device?: Device
  /** The size the content is built at, in px. The frame scales it to fit. */
  screen?: DeviceScreen
  /** The address in the browser's bar. */
  url?: string
  /** Px of the window's height the frame leaves free, for a header or a floating nav. */
  clearance?: number
  /** Shows the screen alone, over the whole page. */
  fullscreen?: boolean
  /** Runs when full screen closes: the close button, Escape or Android's back. */
  onFullscreenChange?: (open: boolean) => void
  /** Names the full-screen view for screen readers. */
  label?: string
  className?: string
  children: ReactNode
}

// Phone, browser and full screen share one element tree, so switching
// restyles the frame around the content and never remounts it: whatever
// you'd typed or opened in there stays.
export function DeviceFrame({
  device = "phone",
  screen = SCREENS[device],
  url,
  clearance = 48,
  fullscreen = false,
  onFullscreenChange,
  label = "Full screen preview",
  className,
  children,
}: DeviceFrameProps) {
  const phone = device === "phone"
  const reduced = useReducedMotion()
  const holder = useRef<HTMLDivElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const [frame, animate] = useAnimate<HTMLDivElement>()

  const shown = useRef(device)
  useLayoutEffect(() => {
    if (shown.current === device) return
    shown.current = device
    animate(frame.current, reduced ? { opacity: [0, 1] } : { opacity: [0, 1], y: [8, 0] }, DEVICE_FADE)
  }, [device, reduced, animate, frame])

  // Open, the frame leaves the page, so its holder keeps the height it had and
  // closing lands you back where you were.
  useLayoutEffect(() => {
    const el = dialog.current
    const place = holder.current
    if (!el || !place) return
    if (fullscreen && !el.open) {
      place.style.height = `${place.getBoundingClientRect().height}px`
      el.showModal()
      animate(frame.current, { opacity: [0, 1] }, FULLSCREEN_FADE)
    } else if (!fullscreen) {
      if (el.open) el.close()
      place.style.height = ""
    }
  }, [fullscreen, animate, frame])

  useEffect(() => {
    if (!fullscreen) return
    const root = document.documentElement
    const { overflow } = root.style
    root.style.overflow = "hidden"
    return () => { root.style.overflow = overflow }
  }, [fullscreen])

  return (
    <div ref={holder} className={cn("w-full", className)}>
      {/* Closed, it's display: contents and has no role: the page lays out as
          if it weren't there. Open, it's a modal dialog in the top layer. */}
      <dialog
        ref={dialog}
        role={fullscreen ? undefined : "presentation"}
        aria-label={fullscreen ? label : undefined}
        onClose={() => onFullscreenChange?.(false)}
        className={cn(
          "group/fullscreen contents text-inherit",
          "open:fixed open:inset-0 open:m-0 open:flex open:size-full open:max-h-none open:max-w-none open:flex-col open:gap-2 open:overflow-hidden open:border-0 open:bg-background open:p-2",
        )}
      >
        <div className="hidden justify-end group-open/fullscreen:flex">
          <Button variant="close" size="icon" aria-label="Close full screen" onClick={() => dialog.current?.close()}>
            <CloseIcon />
          </Button>
        </div>
        {/* The query container the phone's corners are measured against. */}
        <div
          className="@container mx-auto w-full max-w-(--frame-fit) group-open/fullscreen:my-auto group-open/fullscreen:max-w-(--frame-full)"
          style={{ "--frame-fit": frameWidth(device, screen, clearance), "--frame-full": fullscreenWidth(screen) } as CSSProperties}
        >
          <div
            ref={frame}
            data-device={device}
            className={cn(
              "w-full border border-(--glass-border) bg-card shadow-[0_8px_32px_var(--shadow-strong)]",
              phone
                ? "rounded-[calc(var(--screen-width)*62/440+11px)] p-2.5 [--screen-width:calc(100cqw-22px)]"
                : "overflow-hidden rounded-xl",
              "group-open/fullscreen:rounded-none group-open/fullscreen:border-0 group-open/fullscreen:bg-transparent group-open/fullscreen:p-0 group-open/fullscreen:shadow-none group-open/fullscreen:[--screen-width:100cqw]",
            )}
          >
            {!phone && (
              <div aria-hidden="true" className="flex h-10 items-center gap-3 border-b border-(--glass-border) px-4 group-open/fullscreen:hidden">
                <div className="flex gap-1.5">
                  <span className="size-2.5 rounded-full bg-(--browser-dot)" />
                  <span className="size-2.5 rounded-full bg-(--browser-dot)" />
                  <span className="size-2.5 rounded-full bg-(--browser-dot)" />
                </div>
                {url && (
                  <div className="mx-auto max-w-90 flex-1 truncate rounded-lg bg-(--glass-bg) px-3 py-1 text-center text-xs leading-[1.5] font-medium text-muted-foreground">
                    {url}
                  </div>
                )}
              </div>
            )}
            <ScaledScreen
              screen={screen}
              className={cn(
                "bg-background",
                phone && "rounded-[calc(var(--screen-width)*62/440)] outline-1 -outline-offset-1 outline-(--image-outline)",
              )}
            >
              {children}
            </ScaledScreen>
          </div>
        </div>
      </dialog>
    </div>
  )
}

const OPTIONS = [
  { device: "browser", name: "Web" },
  { device: "phone", name: "Mobile" },
] as const

export interface DeviceSwitchProps {
  value: Device
  onValueChange: (device: Device) => void
  /** Names the pair of buttons for screen readers. */
  label?: string
  className?: string
}

/** Web / Mobile: a thumb that slides to the picked side. */
export function DeviceSwitch({ value, onValueChange, label = "Show as", className }: DeviceSwitchProps) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn("relative grid w-fit grid-cols-2 rounded-lg border border-(--glass-border) bg-(--glass-bg) p-0.5", className)}
    >
      <motion.span
        aria-hidden="true"
        className="absolute inset-y-0.5 left-0.5 w-[calc(50%-2px)] rounded-md bg-(--switch-thumb) shadow-[0_1px_2px_var(--shadow-deep)]"
        initial={false}
        animate={{ x: value === "phone" ? "100%" : "0%" }}
        transition={SPRING_SNAP}
      />
      {OPTIONS.map((option) => (
        <motion.button
          key={option.device}
          type="button"
          aria-pressed={option.device === value}
          onClick={() => onValueChange(option.device)}
          className="relative min-w-16 rounded-md px-3 py-1 text-sm font-medium outline-none focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
          initial={false}
          animate={{ color: option.device === value ? "var(--foreground)" : "var(--muted-foreground)" }}
          transition={SPRING_SNAP}
        >
          {option.name}
        </motion.button>
      ))}
    </div>
  )
}
