"use client"

import { formatFileSize } from "@ui-sdk/react/file-input"
import { Children, useCallback, type ComponentProps, type ReactNode } from "react"
import { MiddleTruncate } from "@/components/ily2a/middle-truncate"
import { Spinner, useShowSpinner } from "@/components/ily2a/spinner"
import { cn } from "@/lib/utils"

const STROKE = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" } as const
const SMALL_BUTTON = "relative shrink-0 cursor-pointer rounded-sm outline-none focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"

// Hugeicons: file-01, alert-02.
const FILE = [
  "M8 7L16 7M8 11L12 11",
  "M13 21.5V21C13 18.1716 13 16.7574 13.8787 15.8787C14.7574 15 16.1716 15 19 15H19.5M20 13.3431V10C20 6.22876 20 4.34315 18.8284 3.17157C17.6569 2 15.7712 2 12 2C8.22877 2 6.34315 2 5.17157 3.17157C4 4.34314 4 6.22876 4 10L4 14.5442C4 17.7892 4 19.4117 4.88607 20.5107C5.06508 20.7327 5.26731 20.9349 5.48933 21.1139C6.58831 22 8.21082 22 11.4558 22C12.1614 22 12.5141 22 12.8372 21.886C12.9044 21.8623 12.9702 21.835 13.0345 21.8043C13.3436 21.6564 13.593 21.407 14.0919 20.9081L18.8284 16.1716C19.4065 15.5935 19.6955 15.3045 19.8478 14.9369C20 14.5694 20 14.1606 20 13.3431Z",
]
const WARNING = [
  "M13.9248 21H10.0752C5.44476 21 3.12955 21 2.27636 19.4939C1.42317 17.9879 2.60736 15.9914 4.97574 11.9985L6.90057 8.75333C9.17559 4.91778 10.3131 3 12 3C13.6869 3 14.8244 4.91777 17.0994 8.75332L19.0243 11.9985C21.3926 15.9914 22.5768 17.9879 21.7236 19.4939C20.8704 21 18.5552 21 13.9248 21Z",
  "M12 9V13",
  "M12.125 16.75H12M12.25 16.75C12.25 16.8881 12.1381 17 12 17C11.8619 17 11.75 16.8881 11.75 16.75C11.75 16.6119 11.8619 16.5 12 16.5C12.1381 16.5 12.25 16.6119 12.25 16.75Z",
]

/** A file the browser holds, shown without sending it anywhere. */
function LocalPicture({ file }: { file: File }) {
  const ref = useCallback(
    (image: HTMLImageElement | null) => {
      if (!image) return
      const url = URL.createObjectURL(file)
      image.src = url
      return () => URL.revokeObjectURL(url)
    },
    [file],
  )
  // eslint-disable-next-line @next/next/no-img-element -- next/image only exists in Next.js apps
  return <img ref={ref} alt="" className="size-full object-cover" />
}

export type AttachmentProps = Omit<ComponentProps<"div">, "children"> & {
  /** A file the browser holds: its name, its size and, for an image, its picture come from it. */
  file?: File
  /** The file's name. */
  name?: string
  /** Its size, in bytes. */
  size?: number
  /** A picture of it, in place of the file glyph. */
  src?: string
  /** The line under the name, in place of the size. */
  description?: ReactNode
  /** It's on its way: from 0 to 1 the ring fills, and null spins it. */
  progress?: number | null
  /** It has arrived: the ring closes into a tick. */
  done?: boolean
  /** It didn't make it, and why. */
  error?: ReactNode
  /** Shows a button beside the error that tries again. */
  onRetry?: () => void
  retryLabel?: string
  /** Shows a button that takes it away. */
  onRemove?: () => void
  /** The remove button's name. */
  removeLabel?: string
  /** A control of your own, after the rest. */
  action?: ReactNode
}

/** A file in a chat: its picture or a glyph, its name, and how far it has come. */
export function Attachment({
  file,
  name = file?.name ?? "",
  size = file?.size,
  src,
  description,
  progress,
  done = false,
  error,
  onRetry,
  retryLabel = "Try again",
  onRemove,
  removeLabel = `Remove ${name}`,
  action,
  className,
  ...props
}: AttachmentProps) {
  const sending = progress !== undefined && !done && !error
  // The ring takes the picture's place once sending has taken a moment, and stays long enough to be seen.
  // It's there unseen before that, so a quick send still closes it into its tick.
  const spinning = useShowSpinner(sending)
  const ring = !error && (spinning || done)
  const picture = src ? (
    // eslint-disable-next-line @next/next/no-img-element -- next/image only exists in Next.js apps
    <img src={src} alt="" className="size-full object-cover" />
  ) : file?.type.startsWith("image/") ? (
    <LocalPicture file={file} />
  ) : null

  return (
    <div
      data-slot="attachment"
      {...props}
      className={cn(
        "flex w-60 max-w-full min-w-0 items-center gap-2.5 rounded-lg border bg-(--glass-bg) p-1.5 pr-3 text-left",
        error ? "border-destructive" : "border-(--glass-border)",
        className,
      )}
    >
      <span className="relative grid size-9 shrink-0 place-items-center overflow-hidden rounded-md bg-(--attachment) text-muted-foreground *:col-start-1 *:row-start-1">
        {error ? (
          <svg {...STROKE} aria-hidden="true" className="size-5 text-destructive">{WARNING.map((d) => <path key={d} d={d} />)}</svg>
        ) : (
          <>
            {!ring && (picture ?? <svg {...STROKE} aria-hidden="true" className="size-5">{FILE.map((d) => <path key={d} d={d} />)}</svg>)}
            {(sending || ring) && <Spinner progress={progress ?? undefined} done={done} className={cn(!ring && "opacity-0")} />}
          </>
        )}
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <MiddleTruncate text={name} className="text-sm leading-normal font-medium text-foreground" />
        <span className={cn("text-xs leading-normal", error ? "text-foreground" : "truncate text-muted-foreground tabular-nums")}>
          {error ||
            (sending && typeof progress === "number"
              ? `${Math.round(progress * 100)}%`
              : (description ?? (size === undefined ? null : formatFileSize(size))))}
          {error && onRetry && (
            <>
              {" "}
              <button type="button" onClick={onRetry} className={cn(SMALL_BUTTON, "font-bold underline underline-offset-2 after:absolute after:-inset-x-2 after:-inset-y-3")}>
                {retryLabel}{" "}
                <span className="sr-only">{name}</span>
              </button>
            </>
          )}
        </span>
      </span>
      {onRemove && <AttachmentRemove aria-label={removeLabel} onClick={onRemove} />}
      {action}
    </div>
  )
}

/** The cross that takes a file away. */
export function AttachmentRemove({ className, ...props }: ComponentProps<"button">) {
  return (
    <button type="button" {...props} className={cn(SMALL_BUTTON, "text-muted-foreground after:absolute after:-inset-3 [@media(any-hover:hover)_and_(any-pointer:fine)]:hover:text-foreground", className)}>
      <svg {...STROKE} aria-hidden="true" className="size-4.5">
        <path d="M19 5L5 19M5 5L19 19" />
      </svg>
    </button>
  )
}

/** A row of attachments, as a list. Name it with aria-label. */
export function AttachmentGroup({ className, children, ...props }: ComponentProps<"ul">) {
  return (
    // Safari drops the list's role along with its bullets.
    <ul role="list" data-slot="attachment-group" {...props} className={cn("flex flex-wrap gap-2", className)}>
      {Children.map(children, (child) => child != null && typeof child !== "boolean" && <li className="max-w-full min-w-0">{child}</li>)}
    </ul>
  )
}
