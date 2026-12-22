import type { CSSProperties, ComponentProps } from "react"
import { cn } from "@/lib/utils"

export type ShimmerProps = ComponentProps<"span"> & {
  /** Seconds for one sweep. */
  duration?: number
}

/** Text with a light sweeping across it, for "Drafting a reply…" while it's being written. */
export function Shimmer({ duration = 2, className, style, ...props }: ShimmerProps) {
  return (
    <span
      data-slot="shimmer"
      {...props}
      style={{ "--shimmer-duration": `${duration}s`, ...style } as CSSProperties}
      className={cn(
        // The light is a band of the text's own colour, in a background three times its width, clipped to the letters.
        "inline-block bg-[linear-gradient(90deg,var(--muted-foreground)_40%,var(--foreground)_50%,var(--muted-foreground)_60%)] bg-size-[250%_100%] bg-clip-text text-transparent",
        "animate-[shimmer-sweep_var(--shimmer-duration)_linear_infinite] motion-reduce:animate-none",
        // Still, and in Windows High Contrast, it's plain text in the system's colour.
        "bg-position-[0%_0%] forced-colors:bg-none forced-colors:text-[CanvasText]",
        className,
      )}
    />
  )
}
