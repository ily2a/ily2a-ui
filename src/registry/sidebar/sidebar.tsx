"use client"

import { Drawer, DrawerBackdrop, DrawerClose, DrawerContent, DrawerTitle } from "@ui-sdk/react/drawer"
import { useShortcut } from "@ui-sdk/react/shortcuts"
import {
  cloneElement,
  createContext,
  createElement,
  useContext,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
  type RefObject,
} from "react"
import { Button, type ButtonProps } from "@/components/ily2a/button"
import { SlidingThumb } from "@/components/ily2a/toggle"
import { Tooltip } from "@/components/ily2a/tooltip"
import { cn } from "@/lib/utils"

// The same time both ways, and it turns around mid-move.
const EASE = "duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"
const ICONS_ONLY = "group-data-[state=collapsed]/sidebar:group-data-[collapsible=icon]/sidebar:opacity-0"

interface SidebarState {
  open: boolean
  setOpen: (open: boolean) => void
  /** The drawer it becomes when the layout is too narrow for it. */
  drawerOpen: boolean
  setDrawerOpen: (open: boolean) => void
  /** Whether the layout is too narrow, so it's a drawer. Known once it's in the browser. */
  narrow: boolean
  /** Opens or closes it: the drawer in a narrow layout, the sidebar in a wide one. */
  toggle: () => void
  shortcut: string | null
  panel: RefObject<HTMLDivElement | null>
  panelId: string
}

const SidebarContext = createContext<SidebarState | null>(null)

// What a Sidebar tells its parts: closed to its icons, or in the drawer.
const PanelContext = createContext<{ collapsed: boolean; close?: () => void }>({ collapsed: false })

/** The sidebar's state, for a part of your own: open, setOpen, toggle, and narrow when it's a drawer. */
export function useSidebar() {
  const sidebar = useContext(SidebarContext)
  if (!sidebar) throw new Error("useSidebar needs a SidebarProvider around it.")
  return sidebar
}

// The container query decides whether the sidebar fits, in CSS, so the server's HTML is right at
// any width. This reads its decision.
const fits = (panel: HTMLElement | null) => !panel || getComputedStyle(panel).display !== "none"

export type SidebarProviderProps = ComponentProps<"div"> & {
  /** Open shows the names; closed leaves the icons, or nothing. Pass it to control it. */
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** The keys that open and close it: ⌘B on a Mac, Ctrl+B elsewhere. null for none. Bold in a text field stays bold. */
  shortcut?: string | null
}

/** Around the Sidebar and the page beside it. Under 672px wide, the sidebar is a drawer. */
export function SidebarProvider({
  open: openProp,
  defaultOpen = true,
  onOpenChange,
  shortcut = "mod+b",
  className,
  children,
  ...props
}: SidebarProviderProps) {
  const [uncontrolled, setUncontrolled] = useState(defaultOpen)
  const open = openProp ?? uncontrolled
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [narrow, setNarrow] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const panelId = useId()

  const setOpen = (next: boolean) => {
    if (openProp === undefined) setUncontrolled(next)
    onOpenChange?.(next)
  }
  const toggle = () => (fits(panel.current) ? setOpen(!open) : setDrawerOpen((was) => !was))

  useLayoutEffect(() => {
    const layout = root.current
    if (!layout) return
    const resizes = new ResizeObserver(() => {
      const wide = fits(panel.current)
      setNarrow(!wide)
      // Wide again, it's beside the page: the drawer has nothing left to do.
      if (wide) setDrawerOpen(false)
    })
    resizes.observe(layout)
    return () => resizes.disconnect()
  }, [])

  // A modal pauses the page's shortcuts, so it can't close the drawer: Escape does.
  useShortcut(shortcut, toggle, { allowInInput: false, description: "Sidebar" })

  return (
    <SidebarContext value={{ open, setOpen, drawerOpen, setDrawerOpen, narrow, toggle, shortcut, panel, panelId }}>
      <div
        ref={root}
        data-slot="sidebar-provider"
        {...props}
        className={cn("@container/sidebar flex min-h-svh w-full [--sidebar-width-icon:3.5rem] [--sidebar-width:16rem]", className)}
      >
        {children}
      </div>
    </SidebarContext>
  )
}

// The room it takes beside the page. Sticky, so it stays while the page scrolls, and no taller
// than a box it's in.
const GAP = [
  "group/sidebar sticky top-0 hidden h-svh max-h-full shrink-0 self-start @2xl/sidebar:block",
  "w-(--sidebar-width) transition-[width]",
  EASE,
  "data-[variant=floating]:p-2",
  "data-[state=collapsed]:data-[collapsible=icon]:w-(--sidebar-width-icon) data-[variant=floating]:data-[state=collapsed]:data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+1rem)]",
  "data-[state=collapsed]:data-[collapsible=offcanvas]:w-0",
].join(" ")

const PANEL = [
  "flex h-full w-full flex-col overflow-hidden text-foreground transition-[translate,visibility]",
  EASE,
  "group-data-[variant=flush]/sidebar:border-e group-data-[variant=flush]/sidebar:border-(--glass-border) group-data-[variant=flush]/sidebar:bg-card",
  "group-data-[variant=floating]/sidebar:rounded-xl group-data-[variant=floating]/sidebar:bg-(--surface-glass) group-data-[variant=floating]/sidebar:shadow-[inset_0_0_0_1px_var(--glass-border),0_8px_32px_var(--shadow-deep)] group-data-[variant=floating]/sidebar:backdrop-blur-[20px] group-data-[variant=floating]/sidebar:backdrop-saturate-300",
  // Closed to nothing, it keeps its width and slides past the edge, where nobody can reach it.
  "group-data-[collapsible=offcanvas]/sidebar:w-(--sidebar-width) group-data-[variant=floating]/sidebar:group-data-[collapsible=offcanvas]/sidebar:w-[calc(var(--sidebar-width)-1rem)]",
  "group-data-[state=collapsed]/sidebar:group-data-[collapsible=offcanvas]/sidebar:invisible group-data-[state=collapsed]/sidebar:group-data-[collapsible=offcanvas]/sidebar:-translate-x-[calc(100%+0.5rem)] rtl:group-data-[state=collapsed]/sidebar:group-data-[collapsible=offcanvas]/sidebar:translate-x-[calc(100%+0.5rem)]",
].join(" ")

// The drawer slides and dims the page itself.
const DRAWER = [
  "flex h-dvh w-(--sidebar-width) max-w-[calc(100vw-3rem)] flex-col overflow-hidden border-(--glass-border) bg-(--surface-blur) pb-[env(safe-area-inset-bottom)] text-foreground outline-none backdrop-blur-xl",
  "data-[side=left]:rounded-r-xl data-[side=left]:border-r data-[side=right]:rounded-l-xl data-[side=right]:border-l",
].join(" ")

const CLOSE =
  "grid size-11 cursor-pointer place-items-center rounded-md text-muted-foreground outline-none transition-[color,scale] duration-200 active:scale-95 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring motion-reduce:active:scale-100 [@media(any-hover:hover)_and_(any-pointer:fine)]:hover:text-foreground"

export type SidebarProps = Omit<ComponentProps<"nav">, "aria-label"> & {
  /** Names it for screen readers, like "Workspace". */
  "aria-label": string
  /** What's left while it's closed: its icons, or nothing. */
  collapsible?: "icon" | "offcanvas"
  /** A glass panel clear of the edges, or flat against them. */
  variant?: "floating" | "flush"
  /** Names the drawer's close button. */
  closeLabel?: string
}

/** The panel beside the page. In a narrow layout its parts move into a drawer from the start edge. */
export function Sidebar({
  "aria-label": label,
  collapsible = "icon",
  variant = "floating",
  closeLabel = "Close",
  className,
  children,
  ...props
}: SidebarProps) {
  const { open, drawerOpen, setDrawerOpen, panel, panelId } = useSidebar()
  return (
    <>
      <div
        ref={panel}
        data-slot="sidebar"
        data-state={open ? "expanded" : "collapsed"}
        data-collapsible={collapsible}
        data-variant={variant}
        className={GAP}
      >
        <nav {...props} id={panelId} aria-label={label} className={cn(PANEL, className)}>
          <PanelContext value={{ collapsed: !open && collapsible === "icon" }}>{children}</PanelContext>
        </nav>
      </div>
      <Drawer open={drawerOpen} onOpenChange={setDrawerOpen} side="start">
        <DrawerBackdrop className="fixed inset-0 bg-(--surface-blur) backdrop-blur-sm" />
        <DrawerContent className={DRAWER}>
          <div className="flex shrink-0 justify-end px-1.5 pt-1.5">
            <DrawerTitle className="sr-only">{label}</DrawerTitle>
            <DrawerClose aria-label={closeLabel} className={CLOSE}>
              {/* Hugeicons cancel-01. */}
              <svg aria-hidden="true" viewBox="0 0 24 24" width={20} height={20} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 5L5 19M5 5L19 19" />
              </svg>
            </DrawerClose>
          </div>
          <nav aria-label={label} className="flex min-h-0 flex-1 flex-col">
            <PanelContext value={{ collapsed: false, close: () => setDrawerOpen(false) }}>{children}</PanelContext>
          </nav>
        </DrawerContent>
      </Drawer>
    </>
  )
}

/** At the top, like your logo or a workspace's name. */
export function SidebarHeader({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="sidebar-header" {...props} className={cn("flex shrink-0 flex-col gap-0.5 p-2.5", className)} />
}

/** At the bottom, like settings or who's signed in. */
export function SidebarFooter({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="sidebar-footer" {...props} className={cn("flex shrink-0 flex-col gap-0.5 p-2.5", className)} />
}

/** The middle, which scrolls. A thumb slides to the current page when it changes. */
export function SidebarContent({ className, children, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-content"
      {...props}
      className={cn(
        "relative isolate flex min-h-0 flex-1 flex-col gap-4 overflow-x-hidden overflow-y-auto overscroll-contain px-2.5 py-1 [scrollbar-width:thin]",
        // A scrollbar would push the icons off centre.
        "group-data-[state=collapsed]/sidebar:[scrollbar-width:none]",
        // Once the thumb is measured, it marks the current page; until then, the page wears its own fill.
        "[&:has(>[data-slot=toggle-thumb][data-visible])_[aria-current=page]]:bg-transparent",
        className,
      )}
    >
      <SlidingThumb on="aria-current" value="page" className="forced-colors:bg-[Highlight] forced-colors:forced-color-adjust-none" />
      {children}
    </div>
  )
}

export type SidebarGroupProps = ComponentProps<"div"> & {
  /** A few words over the group, like "Projects". They fade while only icons show. */
  label?: ReactNode
}

export function SidebarGroup({ label, className, children, ...props }: SidebarGroupProps) {
  const id = useId()
  return (
    <div
      data-slot="sidebar-group"
      role={label ? "group" : undefined}
      aria-labelledby={label ? id : undefined}
      {...props}
      className={cn("flex flex-col", className)}
    >
      {label && (
        <div id={id} className={cn("flex h-8 shrink-0 items-center px-2 text-xs leading-none font-medium whitespace-nowrap text-muted-foreground transition-opacity", EASE, ICONS_ONLY)}>
          {label}
        </div>
      )}
      {children}
    </div>
  )
}

export function SidebarMenu({ className, ...props }: ComponentProps<"ul">) {
  return <ul data-slot="sidebar-menu" role="list" {...props} className={cn("flex flex-col gap-0.5", className)} />
}

export function SidebarMenuItem(props: ComponentProps<"li">) {
  return <li data-slot="sidebar-menu-item" {...props} />
}

const ROW = [
  "flex h-9 w-full min-w-0 cursor-pointer items-center gap-3 overflow-hidden rounded-md px-2 text-start text-sm font-medium whitespace-nowrap text-muted-foreground no-underline outline-none select-none",
  "[@media(any-hover:hover)_and_(any-pointer:fine)]:hover:bg-(--item-highlight) [@media(any-hover:hover)_and_(any-pointer:fine)]:hover:text-foreground",
  "aria-[current=page]:bg-(--switch-thumb) aria-[current=page]:text-foreground",
  "focus-visible:outline-hidden focus-visible:forced-colors:-outline-offset-2 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
  "forced-colors:aria-[current=page]:forced-color-adjust-none forced-colors:aria-[current=page]:bg-[Highlight] forced-colors:aria-[current=page]:text-[HighlightText]! forced-colors:aria-[current=page]:outline-[HighlightText]",
].join(" ")

export type SidebarMenuButtonProps = Omit<ComponentProps<"a">, "children"> & {
  /** A 20px icon: all that shows while the sidebar is closed to its icons. */
  icon?: ReactNode
  /** Marks the page you're on, and the thumb slides to it. */
  current?: boolean
  /** A count or a word at the end, like unread messages. */
  badge?: ReactNode
  /** What its tooltip says while only icons show. Its words, when they're plain text. */
  tooltip?: string
  /** The element to render, like a router link: <Link href="/inbox" />. With no href or render, it's a button. */
  render?: ReactElement<Record<string, unknown>>
  children: ReactNode
}

/** A row: a link with href or render, a button with neither. In the drawer, a link closes it. */
export function SidebarMenuButton({ icon, current, badge, tooltip, render, href, className, onClick, children, ...props }: SidebarMenuButtonProps) {
  const { collapsed, close } = useContext(PanelContext)
  const own: Record<string, unknown> = {
    ...props,
    "data-sidebar": "menu-button",
    "aria-current": current ? "page" : undefined,
    className: cn(ROW, render?.props.className as string | undefined, className),
    onClick: (event: MouseEvent<HTMLAnchorElement>) => {
      ;(render?.props.onClick as ((event: MouseEvent<HTMLAnchorElement>) => void) | undefined)?.(event)
      onClick?.(event)
      // In the drawer, following a link closes it. A router stops the browser's own navigation
      // to do its own, so a click it cancelled still counts. A menu's trigger stays.
      const plain = event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey
      if (plain && event.currentTarget.matches("a[href]")) close?.()
    },
  }
  const content = (
    <>
      {icon && <span aria-hidden="true" className="grid size-5 shrink-0 place-items-center [&_svg]:size-5">{icon}</span>}
      <span className={cn("min-w-0 flex-1 truncate leading-[1.4] transition-opacity", EASE, ICONS_ONLY)}>{children}</span>
      {badge != null && <span className={cn("shrink-0 text-xs tabular-nums transition-opacity", EASE, ICONS_ONLY)}>{badge}</span>}
    </>
  )
  const element = render
    ? cloneElement(render, { ...own, children: content })
    : createElement(href ? "a" : "button", href ? { ...own, href } : { ...own, type: "button" }, content)

  const label = tooltip ?? (typeof children === "string" ? children : undefined)
  if (!label) return element
  return (
    <Tooltip label={label} side="inline-end" disabled={!collapsed}>
      {element}
    </Tooltip>
  )
}

export type SidebarTriggerProps = Omit<ButtonProps, "variant" | "children"> & {
  /** Names it, and shows in its tooltip beside the shortcut. */
  label?: string
  /** Your own icon. */
  children?: ReactNode
}

/** Opens and closes the sidebar, or its drawer in a narrow layout. */
export function SidebarTrigger({ label = "Sidebar", size = "icon-sm", onClick, children, ...props }: SidebarTriggerProps) {
  const { open, drawerOpen, narrow, toggle, shortcut, panelId } = useSidebar()
  return (
    <Tooltip label={label} shortcut={shortcut ?? undefined}>
      <Button
        variant="ghost"
        size={size}
        aria-label={label}
        aria-expanded={narrow ? drawerOpen : open}
        aria-controls={narrow ? undefined : panelId}
        aria-haspopup={narrow ? "dialog" : undefined}
        {...props}
        onClick={(...args) => {
          const result = onClick?.(...args)
          if (!args[0].defaultPrevented) toggle()
          return result
        }}
      >
        {children ?? (
          // Hugeicons sidebar-left.
          <svg aria-hidden="true" viewBox="0 0 24 24" width={20} height={20} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="rtl:-scale-x-100">
            <path d="M2 12C2 8.31087 2 6.4663 2.81382 5.15877C3.1149 4.67502 3.48891 4.25427 3.91891 3.91554C5.08116 3 6.72077 3 10 3H14C17.2792 3 18.9188 3 20.0811 3.91554C20.5111 4.25427 20.8851 4.67502 21.1862 5.15877C22 6.4663 22 8.31087 22 12C22 15.6891 22 17.5337 21.1862 18.8412C20.8851 19.325 20.5111 19.7457 20.0811 20.0845C18.9188 21 17.2792 21 14 21H10C6.72077 21 5.08116 21 3.91891 20.0845C3.48891 19.7457 3.1149 19.325 2.81382 18.8412C2 17.5337 2 15.6891 2 12Z" />
            <path d="M9.5 3L9.5 21M5 7H6M5 10H6" />
          </svg>
        )}
      </Button>
    </Tooltip>
  )
}

/** The page beside the sidebar. */
export function SidebarInset({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="sidebar-inset" {...props} className={cn("flex min-w-0 flex-1 flex-col", className)} />
}
