import type { ComponentProps, ReactNode } from "react"
import { cn } from "@/lib/utils"

export type EmptyProps = Omit<ComponentProps<"div">, "title"> & {
  /** What's missing, in a few words. */
  title: ReactNode
  /** A mark above the title. It's hidden from assistive tech. */
  icon?: ReactNode
  /** A button or a link: the way to start. */
  action?: ReactNode
}

/** What a list shows when there's nothing in it yet. */
export function Empty({ title, icon, action, className, children, ...props }: EmptyProps) {
  return (
    <div data-slot="empty" {...props} className={cn("flex w-full flex-col items-center gap-4 px-6 py-10 text-center", className)}>
      {icon && <span aria-hidden="true" className="text-muted-foreground [&_svg]:size-6">{icon}</span>}
      {/* Only the words are the status, so the button isn't read out with them. */}
      <div role="status" className="flex max-w-sm flex-col gap-1">
        <p className="text-base leading-normal font-medium text-foreground">{title}</p>
        {children && <div className="text-sm leading-normal text-pretty text-muted-foreground">{children}</div>}
      </div>
      {action && <div className="flex flex-wrap justify-center gap-3">{action}</div>}
    </div>
  )
}
