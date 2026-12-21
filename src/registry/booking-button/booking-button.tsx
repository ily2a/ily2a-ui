"use client"

import { Dialog, DialogBackdrop, DialogClose, DialogContent, DialogTitle } from "@ui-sdk/react/dialog"
import { useEffect, useRef, useState, type ReactNode } from "react"
import { Button, type ButtonProps } from "@/components/ily2a/button"
import { useShowSpinner } from "@/components/ily2a/spinner"
import { cn } from "@/lib/utils"

// Shown when the page hasn't loaded by then, so a flaky network never leaves a
// spinner up for good.
const LOAD_TIMEOUT_MS = 15_000
const DEFAULT_HEIGHT = 600
const MIN_HEIGHT = 400
const MAX_HEIGHT = 3000

// Cal.com's embed posts `{ fullType: "CAL::<namespace>:<action>", data }`;
// older frames sent `{ type: "<action>", data: { iframeHeight } }`.
const CLOSE_ACTIONS = new Set(["__closeIframe", "cal:close", "__closeModal"])

function readEmbedMessage(data: unknown): { action: string | null; height: number | null } {
  if (!data || typeof data !== "object") return { action: null, height: null }
  const message = data as Record<string, unknown>
  let action: string | null = null
  if (typeof message.fullType === "string") {
    const parts = message.fullType.split(":")
    if (parts[0] === "CAL" && parts[2]) action = parts[2]
  }
  if (!action && typeof message.type === "string" && message.type) action = message.type
  const finite = (value: unknown) => (typeof value === "number" && Number.isFinite(value) ? value : null)
  const payload = (message.data ?? {}) as Record<string, unknown>
  const nested = (payload.data ?? {}) as Record<string, unknown>
  const height = finite(payload.iframeHeight) ?? finite(nested.iframeHeight) ?? finite(message.iframeHeight)
  return { action, height }
}

function withEmbed(url: string) {
  return `${url}${url.includes("?") ? "&" : "?"}embed=true`
}

function CloseIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width={20} height={20} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 5L5 19M5 5L19 19" />
    </svg>
  )
}

export type BookingButtonProps = Omit<ButtonProps, "render" | "children"> & {
  /** The booking page, like https://cal.com/you/30min. The button links to it. */
  url: string
  /** The page the dialog shows. Defaults to `url` with `embed=true`, Cal.com's embed view. */
  embedUrl?: string
  /** Names the dialog and its page for screen readers. */
  title?: string
  children?: ReactNode
}

export function BookingButton({
  url,
  embedUrl = withEmbed(url),
  title = "Book a call",
  variant = "cta",
  press = "lift",
  onClick,
  children = "Book a call",
  ...rest
}: BookingButtonProps) {
  const [open, setOpen] = useState(false)
  // A new key remounts the page on every open, so its onLoad fires again.
  const [frameKey, setFrameKey] = useState(0)
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)
  const [height, setHeight] = useState(DEFAULT_HEIGHT)
  const frame = useRef<HTMLIFrameElement>(null)
  // Once the page has taken a moment, and then long enough to be seen.
  const spinning = useShowSpinner(open && !loaded && !failed)

  useEffect(() => {
    if (!open || loaded || failed) return
    const timer = window.setTimeout(() => setFailed(true), LOAD_TIMEOUT_MS)
    return () => window.clearTimeout(timer)
  }, [open, loaded, failed, frameKey])

  // The booking page says when it's done or closed, and how tall it is. Only
  // our own frame counts: any other cal.com frame on the page could post too.
  useEffect(() => {
    if (!open) return
    const onMessage = (event: MessageEvent) => {
      if (!frame.current || event.source !== frame.current.contentWindow) return
      const { action, height: next } = readEmbedMessage(event.data)
      if (action && CLOSE_ACTIONS.has(action)) setOpen(false)
      if (action === "__dimensionChanged" && next !== null) setHeight(Math.min(MAX_HEIGHT, Math.max(MIN_HEIGHT, next)))
    }
    window.addEventListener("message", onMessage)
    return () => window.removeEventListener("message", onMessage)
  }, [open])

  // A real link to the booking page: crawlers, agents and visitors without
  // JavaScript follow it, and Cmd/Ctrl/Shift or a middle click open it in a
  // new tab. A plain click opens the dialog instead.
  const handleClick: NonNullable<ButtonProps["onClick"]> = (event, details) => {
    onClick?.(event, details)
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return
    event.preventDefault()
    setFrameKey((key) => key + 1)
    setLoaded(false)
    setFailed(false)
    setHeight(DEFAULT_HEIGHT)
    setOpen(true)
  }

  return (
    <>
      <Button
        {...rest}
        variant={variant}
        press={press}
        aria-haspopup="dialog"
        // eslint-disable-next-line jsx-a11y/anchor-has-content -- UI SDK fills the link with the button's children
        render={<a href={url} />}
        onClick={handleClick}
      >
        {children}
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogBackdrop className="fixed inset-0 bg-(--surface-blur) backdrop-blur-sm transition-opacity duration-200 data-ending-style:duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <DialogContent
          className={cn(
            // Fixed on every side with auto margins and a fitted height:
            // centred, and as tall as the page inside it, up to 800px.
            "fixed inset-5 m-auto flex h-fit max-h-200 max-w-280 flex-col overflow-hidden rounded-xl border border-primary bg-(--surface-blur) backdrop-blur-xl",
            "transition-[opacity,scale] duration-200 data-ending-style:duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
            "data-ending-style:scale-98 data-ending-style:opacity-0 data-starting-style:scale-98 data-starting-style:opacity-0",
          )}
        >
          <DialogTitle className="sr-only">{title}</DialogTitle>

          {spinning && !failed && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div role="status" aria-label="Loading" className="size-8 animate-spin rounded-full border-2 border-(--spinner-track) border-t-primary" />
            </div>
          )}
          <div aria-live="polite" className="sr-only">{loaded && !failed ? "Ready" : ""}</div>

          {failed ? (
            <div role="alert" className="flex h-100 flex-col items-center justify-center gap-3 px-6 text-center text-foreground">
              <p className="text-sm">The page couldn&apos;t load.</p>
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-sm font-bold text-primary underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                Open it in a new tab
              </a>
            </div>
          ) : (
            <div className="min-h-0 flex-1 touch-pan-y overflow-y-auto">
              {/* allow-same-origin and allow-scripts: Cal.com needs them for its own sign-in and cookies. */}
              <iframe
                key={frameKey}
                ref={frame}
                src={embedUrl}
                title={title}
                sandbox="allow-same-origin allow-scripts allow-popups allow-forms"
                onLoad={() => setLoaded(true)}
                className="block w-full border-0"
                style={{ height }}
              />
            </div>
          )}

          <DialogClose
            render={<Button variant="close" size="icon" aria-label="Close" />}
            className="absolute top-4 left-4 z-10"
          >
            <CloseIcon />
          </DialogClose>
        </DialogContent>
      </Dialog>
    </>
  )
}
