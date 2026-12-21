import { Children, cloneElement, isValidElement, type ComponentProps, type ReactElement, type ReactNode } from "react"
import { cn } from "@/lib/utils"

const STROKE = { "aria-hidden": true, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" } as const

const ITEM = "min-w-0 rounded-sm text-sm leading-[1.4] font-medium tracking-[-0.01em] wrap-break-word focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
const LINK = "text-muted-foreground no-underline transition-colors duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none [@media(any-hover:hover)_and_(any-pointer:fine)]:hover:text-foreground"

function Chevron() {
  return (
    <svg {...STROKE} className="size-4 shrink-0 text-muted-foreground rtl:-scale-x-100">
      <path d="M9.00005 6C9.00005 6 15 10.4189 15 12C15 13.5812 9 18 9 18" />
    </svg>
  )
}

export interface BreadcrumbProps {
  /** Names the nav for screen readers. */
  label?: string
  className?: string
  children: ReactNode
}

/** The way back up a page. The last item, with no href, is where you are. A long trail wraps. */
export function Breadcrumb({ label = "Breadcrumb", className, children }: BreadcrumbProps) {
  const items = Children.toArray(children).filter(isValidElement)
  return (
    <nav aria-label={label} data-slot="breadcrumb" className={cn("w-fit max-w-full min-w-0", className)}>
      <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
        {items.map((item, index) => (
          <li key={item.key} className="inline-flex max-w-full min-w-0 items-center gap-1.5">
            {item}
            {index < items.length - 1 && <Chevron />}
          </li>
        ))}
      </ol>
    </nav>
  )
}

export type BreadcrumbItemProps = Omit<ComponentProps<"a">, "children"> & {
  children: ReactNode
  /** A router link: `render={<Link href="/settings" />}`. The words stay the children. */
  render?: ReactElement<{ className?: string; children?: ReactNode; "data-slot"?: string }>
}

/** One step. Leave href and render off the last one: that's the current page. */
export function BreadcrumbItem({ href, render, className, children, ...props }: BreadcrumbItemProps) {
  const classes = cn(ITEM, href == null && render == null ? "text-foreground" : LINK, className)
  if (href == null && render == null) {
    return (
      <span aria-current="page" data-slot="breadcrumb-item" {...(props as ComponentProps<"span">)} className={classes}>
        {children}
      </span>
    )
  }
  if (render) {
    return cloneElement(render, {
      ...props,
      "data-slot": "breadcrumb-item",
      className: cn(classes, render.props.className),
      children,
    })
  }
  return (
    <a href={href} data-slot="breadcrumb-item" className={classes} {...props}>
      {children}
    </a>
  )
}
