"use client"

import {
  NavigationMenu as SdkNavigationMenu,
  NavigationMenuContent as SdkNavigationMenuContent,
  NavigationMenuIndicator,
  NavigationMenuItem as SdkNavigationMenuItem,
  NavigationMenuLink as SdkNavigationMenuLink,
  NavigationMenuList as SdkNavigationMenuList,
  NavigationMenuTrigger as SdkNavigationMenuTrigger,
  NavigationMenuViewport,
} from "@ui-sdk/react/navigation-menu"
import type { ComponentProps, ReactNode } from "react"
import { cn } from "@/lib/utils"

const EASE = "ease-[cubic-bezier(0.23,1,0.32,1)]"

type Styled<P> = Omit<P, "className" | "children"> & { className?: string; children?: ReactNode }

const VIEWPORT = [
  "z-50 h-(--viewport-height) w-(--viewport-width) overflow-hidden rounded-xl border border-(--glass-border) bg-popover text-popover-foreground shadow-[0_8px_32px_var(--shadow-deep)]",
  "[--panel-height:var(--available-height)] origin-(--transform-origin)",
  // It follows the open trigger and takes the size of its panel, so switching panels slides and resizes it.
  `transition-[opacity,scale,width,height,left,top] duration-200 ${EASE}`,
  "data-ending-style:scale-97 data-ending-style:opacity-0 data-ending-style:duration-150 data-starting-style:scale-97 data-starting-style:opacity-0",
  "motion-reduce:transition-opacity motion-reduce:data-ending-style:scale-100 motion-reduce:data-starting-style:scale-100",
].join(" ")

const CONTENT = [
  "absolute start-0 top-0 max-h-(--panel-height) w-max max-w-[calc(100vw-2rem)] overflow-y-auto overscroll-contain",
  // A panel giving way slides off the way the next one comes from, and fades.
  `transition-[opacity,translate] duration-200 ${EASE} data-starting-style:opacity-0 data-ending-style:opacity-0`,
  "data-[motion=from-end]:data-starting-style:translate-x-6 data-[motion=to-end]:data-ending-style:translate-x-6",
  "data-[motion=from-start]:data-starting-style:-translate-x-6 data-[motion=to-start]:data-ending-style:-translate-x-6",
  "rtl:data-[motion=from-end]:data-starting-style:-translate-x-6 rtl:data-[motion=to-end]:data-ending-style:-translate-x-6",
  "rtl:data-[motion=from-start]:data-starting-style:translate-x-6 rtl:data-[motion=to-start]:data-ending-style:translate-x-6",
  "motion-reduce:transition-none",
].join(" ")

const TOP = [
  "relative z-10 inline-flex h-9 items-center gap-1 rounded-lg px-3 text-sm leading-[1.4] font-medium text-muted-foreground no-underline outline-none select-none",
  "transition-colors duration-150 [@media(any-hover:hover)_and_(any-pointer:fine)]:hover:text-foreground data-[open]:text-foreground data-[current]:text-foreground",
  "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
  "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50 motion-reduce:transition-none",
  // High Contrast drops the pill under it, so the current page gets a bar.
  "forced-colors:data-[current]:after:absolute forced-colors:data-[current]:after:inset-x-3 forced-colors:data-[current]:after:bottom-0.5 forced-colors:data-[current]:after:h-0.5 forced-colors:data-[current]:after:bg-[Highlight] forced-colors:data-[current]:after:forced-color-adjust-none",
].join(" ")

export type NavigationMenuProps = Omit<ComponentProps<typeof SdkNavigationMenu>, "children"> & {
  children?: ReactNode
  /** Names the navigation, like "Main". */
  "aria-label": string
  /** Where the panel opens, against its trigger. */
  side?: ComponentProps<typeof NavigationMenuViewport>["side"]
  align?: ComponentProps<typeof NavigationMenuViewport>["align"]
}

/** A site's top nav. A pill follows the pointer along the row, and one panel slides between the triggers. */
export function NavigationMenu({ className, children, side, align = "start", ...props }: NavigationMenuProps) {
  return (
    <SdkNavigationMenu {...props} className={cn("relative w-max max-w-full", className)}>
      <NavigationMenuIndicator
        followHover
        className={cn(
          "pointer-events-none absolute top-(--active-item-top) left-(--active-item-left) h-(--active-item-height) w-(--active-item-width) rounded-lg bg-(--item-highlight) opacity-0",
          `transition-[opacity,left,top,width,height] duration-200 ${EASE} data-[visible]:opacity-100 motion-reduce:transition-opacity`,
        )}
      />
      {children}
      <NavigationMenuViewport side={side} align={align} sideOffset={8} collisionPadding={16} className={VIEWPORT} />
    </SdkNavigationMenu>
  )
}

export function NavigationMenuList({ className, ...props }: Styled<ComponentProps<typeof SdkNavigationMenuList>>) {
  return <SdkNavigationMenuList {...props} className={cn("flex items-center gap-1 data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch", className)} />
}

/** A trigger and its panel, or one link. */
export function NavigationMenuItem({ className, ...props }: Styled<ComponentProps<typeof SdkNavigationMenuItem>>) {
  return <SdkNavigationMenuItem {...props} className={cn("list-none", className)} />
}

/** Opens its item's panel, on hover or a press. */
export function NavigationMenuTrigger({ className, children, ...props }: Styled<ComponentProps<typeof SdkNavigationMenuTrigger>>) {
  return (
    <SdkNavigationMenuTrigger {...props} className={cn(TOP, "group", className)}>
      {children}
      {/* Hugeicons arrow-down-01. */}
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className={cn("-me-1 size-4 shrink-0 transition-[rotate] duration-200 group-data-[open]:rotate-180 motion-reduce:transition-none", EASE)}
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M18 9.00005C18 9.00005 13.5811 15 12 15C10.4188 15 6 9 6 9" />
      </svg>
    </SdkNavigationMenuTrigger>
  )
}

/** A panel of links. Give the list inside its width, like a grid of two columns. */
export function NavigationMenuContent({ className, children, ...props }: Styled<ComponentProps<typeof SdkNavigationMenuContent>>) {
  return (
    <SdkNavigationMenuContent {...props} className={CONTENT}>
      {/* The padding sits inside, so a closed panel kept in the page takes no room. */}
      <div className={cn("p-2", className)}>{children}</div>
    </SdkNavigationMenuContent>
  )
}

export type NavigationMenuLinkProps = Styled<ComponentProps<typeof SdkNavigationMenuLink>> & {
  /** A line under the title, in a panel. */
  description?: ReactNode
  /** An icon before the title, in a panel. */
  icon?: ReactNode
}

/**
 * A link. In a panel it's a row with a title, and a line and an icon if you give them.
 * In the list it sits beside the triggers. `current` marks the page you're on.
 */
export function NavigationMenuLink({ className, description, icon, children, ...props }: NavigationMenuLinkProps) {
  return (
    <SdkNavigationMenuLink {...props} className={cn(linkClass(description, icon), className)}>
      {description === undefined && icon === undefined ? (
        children
      ) : (
        <>
          {icon && <span aria-hidden="true" className="mt-0.5 inline-flex shrink-0 text-muted-foreground [&_svg]:size-5">{icon}</span>}
          <span className="flex min-w-0 flex-col gap-0.5">
            <span className="font-medium text-foreground">{children}</span>
            {description && <span className="text-muted-foreground">{description}</span>}
          </span>
        </>
      )}
    </SdkNavigationMenuLink>
  )
}

function linkClass(description: ReactNode, icon: ReactNode) {
  const row = description !== undefined || icon !== undefined
  // A link in the top row looks like a trigger; anything else is a row in a panel.
  return row
    ? [
        "flex items-start gap-3 rounded-lg p-3 text-sm leading-[1.4] no-underline outline-none",
        "[@media(any-hover:hover)_and_(any-pointer:fine)]:hover:bg-(--item-highlight) focus-visible:bg-(--item-highlight)",
        "focus-visible:outline-hidden focus-visible:forced-colors:-outline-offset-2 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
        "data-[current]:[&_span.font-medium]:text-primary",
      ].join(" ")
    : cn(TOP, "in-data-[slot=navigation-menu-content]:flex in-data-[slot=navigation-menu-content]:h-auto in-data-[slot=navigation-menu-content]:p-3 in-data-[slot=navigation-menu-content]:text-foreground in-data-[slot=navigation-menu-content]:[@media(any-hover:hover)_and_(any-pointer:fine)]:hover:bg-(--item-highlight) in-data-[slot=navigation-menu-content]:focus-visible:bg-(--item-highlight) in-data-[slot=navigation-menu-content]:focus-visible:ring-inset")
}
