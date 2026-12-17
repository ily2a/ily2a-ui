import type { ComponentProps } from "react"
import { cn } from "@/lib/utils"

const variants = {
  outline: "border-(--tag-border) text-foreground",
  primary: "border-(--color-clear) bg-primary text-primary-foreground",
  glass: "border-(--glass-border) bg-(--glass-bg) text-muted-foreground",
  destructive: "border-destructive text-destructive",
} as const

export type BadgeVariant = keyof typeof variants

export interface BadgeProps extends ComponentProps<"span"> {
  variant?: BadgeVariant
  /** A dot before the text. "live" sends a ring out of it, over and over. */
  dot?: boolean | "live"
}

/** A word or two about what's beside it: a status, a tag, a count. */
export function Badge({ variant = "outline", dot = false, className, children, ...props }: BadgeProps) {
  return (
    <span
      data-slot="badge"
      {...props}
      className={cn(
        "inline-flex w-fit shrink-0 items-center gap-1.5 rounded-lg border px-3 py-1.25 text-[13px] leading-[1.4] font-medium tracking-[-0.01em] whitespace-nowrap [&_svg]:size-4 [&_svg]:shrink-0",
        variants[variant],
        className,
      )}
    >
      {dot && (
        <span aria-hidden="true" data-slot="badge-dot" className={cn("relative size-1.5 shrink-0 rounded-full bg-current", (variant === "outline" || variant === "glass") && "bg-primary")}>
          {dot === "live" && <span className="absolute inset-0 animate-ping rounded-full bg-inherit [animation-duration:2s] motion-reduce:hidden" />}
        </span>
      )}
      {children}
    </span>
  )
}
