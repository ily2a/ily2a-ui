import { Children, cloneElement, isValidElement, type ComponentProps, type ReactElement, type ReactNode } from "react"
import { cn } from "@/lib/utils"

const VARIANTS = {
  default: "",
  outline: "border border-(--glass-border)",
  glass: "border border-(--glass-border) bg-(--surface-blur) backdrop-blur-xl",
} as const

export type ItemVariant = keyof typeof VARIANTS

/** A list of rows. Each child becomes a list item. */
export function ItemGroup({ className, children, ...props }: ComponentProps<"ul">) {
  return (
    // role="list": Safari drops a list's role once its bullets are hidden.
    <ul data-slot="item-group" role="list" {...props} className={cn("flex flex-col gap-1", className)}>
      {Children.map(children, (child) => (child == null || child === false ? null : <li className="flex flex-col">{child}</li>))}
    </ul>
  )
}

export type ItemProps = ComponentProps<"div"> & { variant?: ItemVariant }

/** A row: a picture or an icon, a title and a line of text, and actions at the end. */
export function Item({ variant = "default", className, ...props }: ItemProps) {
  return (
    <div
      data-slot="item"
      data-variant={variant}
      {...props}
      className={cn(
        "relative flex flex-wrap items-center gap-x-4 gap-y-3 rounded-xl p-3 text-start text-sm leading-[1.4]",
        // A row with a link in its title is pressed as a whole: it lights under the pointer, and shows focus round the row.
        "[@media(any-hover:hover)_and_(any-pointer:fine)]:has-[[data-item-link]:hover]:bg-(--item-highlight)",
        "has-[[data-item-link]:focus-visible]:outline-hidden has-[[data-item-link]:focus-visible]:ring-2 has-[[data-item-link]:focus-visible]:ring-ring",
        VARIANTS[variant],
        className,
      )}
    />
  )
}

export type ItemMediaProps = ComponentProps<"div"> & {
  /** icon: a glyph in a tile. image: a picture cut to a square. */
  variant?: "default" | "icon" | "image"
}

export function ItemMedia({ variant = "default", className, ...props }: ItemMediaProps) {
  return (
    <div
      data-slot="item-media"
      data-variant={variant}
      {...props}
      className={cn(
        "flex shrink-0 items-center justify-center self-start",
        variant === "icon" && "size-10 rounded-lg border border-(--glass-border) bg-muted text-muted-foreground [&_svg]:size-5",
        variant === "image" && "size-10 overflow-hidden rounded-lg [&_img]:size-full [&_img]:object-cover",
        className,
      )}
    />
  )
}

/** The title and the line under it. It takes the room the media and actions leave. */
export function ItemContent({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="item-content" {...props} className={cn("flex min-w-0 flex-1 basis-48 flex-col gap-0.5", className)} />
}

type LinkElement = ReactElement<{ className?: string; children?: ReactNode; "data-item-link"?: string }>

export type ItemTitleProps = ComponentProps<"div"> & {
  /** Makes the whole row a link to here. Its actions still work on their own. */
  href?: string
  /** Your router's link, like render={<Link href="/inbox" />}, in place of href. */
  render?: LinkElement
}

// The link's box stretches over the row, so the row is pressed as a whole; actions sit above it.
const LINK = "rounded-[inherit] text-inherit no-underline outline-none after:absolute after:inset-0 after:rounded-xl after:content-['']"

export function ItemTitle({ href, render, className, children, ...props }: ItemTitleProps) {
  const link = render && isValidElement(render)
    ? cloneElement(render, { className: cn(LINK, render.props.className), "data-item-link": "", children })
    : href !== undefined
      ? <a href={href} data-item-link="" className={LINK}>{children}</a>
      : children
  return (
    <div data-slot="item-title" {...props} className={cn("flex min-w-0 items-center gap-2 font-medium text-foreground", className)}>
      {link}
    </div>
  )
}

export function ItemDescription({ className, ...props }: ComponentProps<"p">) {
  return <p data-slot="item-description" {...props} className={cn("line-clamp-2 text-pretty text-muted-foreground", className)} />
}

/** Buttons at the end of the row. They sit above a row's link, so they work on their own. */
export function ItemActions({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="item-actions" {...props} className={cn("relative z-10 flex shrink-0 items-center gap-2", className)} />
}
