import type { ComponentProps } from "react"
import { cn } from "@/lib/utils"

/** A grey shape with a light passing over it, where something is about to be. Size it like what it stands for. */
export function Skeleton({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      aria-hidden="true"
      {...props}
      className={cn(
        "relative h-4 w-full overflow-hidden rounded-md bg-(--skeleton)",
        "after:absolute after:inset-0 after:-translate-x-full after:bg-linear-to-r after:from-transparent after:via-(--skeleton-shine) after:to-transparent",
        "after:animate-[skeleton-sweep_1.8s_ease-in-out_infinite] motion-reduce:after:animate-none",
        className,
      )}
    />
  )
}

export interface SkeletonTextProps {
  lines?: number
  className?: string
}

/** A paragraph's worth of lines. The last one stops short, like a real one. */
export function SkeletonText({ lines = 3, className }: SkeletonTextProps) {
  return (
    <div aria-hidden="true" className={cn("flex w-full flex-col gap-2.5", className)}>
      {Array.from({ length: lines }, (_, line) => (
        <Skeleton key={line} className={line === lines - 1 && lines > 1 ? "w-3/5" : undefined} />
      ))}
    </div>
  )
}
