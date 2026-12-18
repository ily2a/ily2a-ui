import type { ComponentProps } from "react"
import { cn } from "@/lib/utils"

// Same arrival as a Message, once the Conversation is on screen.
const ARRIVE =
  "transition-[opacity,translate] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none group-data-[ready]/conversation:starting:translate-y-2 group-data-[ready]/conversation:starting:opacity-0"

/** A date or a short note between messages. It is not anyone speaking. */
export function Marker({ className, children, ...props }: ComponentProps<"div">) {
  return (
    <div data-slot="marker" {...props} className={cn("flex w-full items-center gap-3 text-center text-sm leading-normal text-muted-foreground", ARRIVE, className)}>
      <span aria-hidden="true" className="h-px min-w-6 flex-1 bg-border" />
      <p className="max-w-[80%] shrink text-pretty">{children}</p>
      <span aria-hidden="true" className="h-px min-w-6 flex-1 bg-border" />
    </div>
  )
}
