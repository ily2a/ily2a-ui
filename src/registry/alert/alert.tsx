import type { ComponentProps, ReactNode } from "react"
import { cn } from "@/lib/utils"

// Hugeicons, as in the toast: information-circle, tick-02 a third bigger about its centre, alert-02.
const WARNING = [
  "M13.9248 21H10.0752C5.44476 21 3.12955 21 2.27636 19.4939C1.42317 17.9879 2.60736 15.9914 4.97574 11.9985L6.90057 8.75333C9.17559 4.91778 10.3131 3 12 3C13.6869 3 14.8244 4.91777 17.0994 8.75332L19.0243 11.9985C21.3926 15.9914 22.5768 17.9879 21.7236 19.4939C20.8704 21 18.5552 21 13.9248 21Z",
  "M12 9V13",
  "M12.125 16.75H12M12.25 16.75C12.25 16.8881 12.1381 17 12 17C11.8619 17 11.75 16.8881 11.75 16.75C11.75 16.6119 11.8619 16.5 12 16.5C12.1381 16.5 12.25 16.6119 12.25 16.75Z",
]
const types = {
  info: {
    edge: "border-(--glass-border)",
    glyph: "text-foreground",
    paths: [
      "M22 12C22 17.5228 17.5228 22 12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12Z",
      "M12 16V12",
      "M12.125 8.25H12M12.25 8.25C12.25 8.11193 12.1381 8 12 8C11.8619 8 11.75 8.11193 11.75 8.25C11.75 8.38807 11.8619 8.5 12 8.5C12.1381 8.5 12.25 8.38807 12.25 8.25Z",
    ],
  },
  success: { edge: "border-primary", glyph: "text-primary", paths: ["M2.667 14.667L7.333 19.333L21.333 4.667"] },
  warning: { edge: "border-(--border-hover)", glyph: "text-foreground", paths: WARNING },
  error: { edge: "border-destructive", glyph: "text-destructive", paths: WARNING },
} as const

export type AlertType = keyof typeof types

export type AlertProps = Omit<ComponentProps<"div">, "title"> & {
  type?: AlertType
  /** What happened, in a few words. */
  title: ReactNode
  /** What to do about it: a button or a link. Beside the text, or under it when there's no room. */
  action?: ReactNode
  /** Shows a close button. Take the alert out of the page when it's called. */
  onClose?: () => void
  /** The close button's name. */
  closeLabel?: string
}

/** A message that stays on the page, beside what it's about. For one that comes and goes, use the Toast. */
export function Alert({ type = "info", title, action, onClose, closeLabel = "Close", className, children, ...props }: AlertProps) {
  const { edge, glyph, paths } = types[type]
  return (
    <div
      role={type === "error" ? "alert" : "status"}
      data-slot="alert"
      {...props}
      className={cn("@container w-full rounded-xl border bg-(--glass-bg) text-foreground", edge, className)}
    >
      <div className="flex items-start gap-3 py-3.5 pr-3.5 pl-4">
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={cn("mt-0.5 size-5 shrink-0", glyph)}
        >
          {/* It draws itself on as the alert appears, in CSS, so the alert needs no script. */}
          {paths.map((d) => (
            <path
              key={d}
              d={d}
              pathLength={1}
              className="transition-[stroke-dashoffset] duration-320 ease-[cubic-bezier(0.23,1,0.32,1)] [stroke-dasharray:1] [stroke-dashoffset:0] motion-reduce:transition-none starting:[stroke-dashoffset:1]"
            />
          ))}
        </svg>
        <div className="flex min-w-0 flex-1 flex-col gap-3 @md:flex-row @md:items-center @md:justify-between @md:gap-6">
          <div className="flex min-w-0 flex-col gap-0.5">
            <p className="text-base leading-normal font-medium">{title}</p>
            {children && <div className="text-sm leading-normal text-pretty text-muted-foreground">{children}</div>}
          </div>
          {action && <div className="flex shrink-0 gap-3">{action}</div>}
        </div>
        {onClose && (
          <button
            type="button"
            aria-label={closeLabel}
            onClick={onClose}
            className="relative mt-0.75 shrink-0 cursor-pointer rounded-sm text-muted-foreground outline-none after:absolute after:-inset-3 [@media(any-hover:hover)_and_(any-pointer:fine)]:hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" width={18} height={18} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 5L5 19M5 5L19 19" />
            </svg>
          </button>
        )}
      </div>
    </div>
  )
}
