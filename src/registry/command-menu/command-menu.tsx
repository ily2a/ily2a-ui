"use client"

import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandItemIcon,
  CommandItemText,
  CommandList,
  CommandShortcut,
} from "@ui-sdk/react/command"
import { Dialog, DialogBackdrop, DialogContent, DialogShortcut, DialogTitle, DialogTrigger } from "@ui-sdk/react/dialog"
import { createContext, use, useEffect, useRef, useState, type ComponentProps, type ReactNode } from "react"
import { cn } from "@/lib/utils"

type Styled<P> = Omit<P, "className" | "children"> & { className?: string; children?: ReactNode }

const KEYS = "text-xs leading-normal text-muted-foreground"

const CloseMenu = createContext<() => void>(() => {})

export type CommandMenuProps = Omit<ComponentProps<typeof Dialog>, "presentation" | "open" | "defaultOpen" | "onOpenChange"> & {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
}

/** Holds the trigger and the content. Picking something closes it. */
export function CommandMenu({ open: openProp, defaultOpen = false, onOpenChange, ...props }: CommandMenuProps) {
  const [openState, setOpenState] = useState(defaultOpen)
  const setOpen = (next: boolean) => {
    setOpenState(next)
    onOpenChange?.(next)
  }
  return (
    <CloseMenu value={() => setOpen(false)}>
      <Dialog {...props} open={openProp ?? openState} onOpenChange={setOpen} />
    </CloseMenu>
  )
}

/** The button that opens it, and its shortcut: ⌘K, or Ctrl+K. Pass your button as render. */
export function CommandMenuTrigger({ shortcut = "mod+k", ...props }: ComponentProps<typeof DialogTrigger>) {
  return <DialogTrigger {...props} shortcut={shortcut} />
}

/** The trigger's shortcut, written for the visitor's keyboard. Goes inside the trigger. */
export function CommandMenuKeys({ className, ...props }: Styled<ComponentProps<typeof DialogShortcut>>) {
  return <DialogShortcut {...props} className={cn("text-xs leading-normal font-medium opacity-80", className)} />
}

// One highlight for the whole list, moved to the row that's picked out, so it
// glides from row to row instead of blinking off and on.
function Highlight() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const box = ref.current
    const list = box?.parentElement
    if (!box || !list) return
    const follow = () => {
      const row = list.querySelector<HTMLElement>("[data-highlighted]")
      if (!row) {
        delete box.dataset.shown
        return
      }
      let top = row.offsetTop
      for (let el = row.offsetParent; el instanceof HTMLElement && el !== list && list.contains(el); el = el.offsetParent) top += el.offsetTop
      box.style.height = `${row.offsetHeight}px`
      box.style.translate = `0 ${top}px`
      // Read its place before it may move, so it starts on the first row rather than flying to it.
      if (!("shown" in box.dataset)) void box.offsetHeight
      box.dataset.shown = ""
    }
    follow()
    // Filtering moves rows under a highlight that stays on the same one, so watch the rows too.
    const rows = new MutationObserver(follow)
    rows.observe(list, { subtree: true, childList: true, attributes: true, attributeFilter: ["data-highlighted", "hidden"] })
    const size = new ResizeObserver(follow)
    size.observe(list)
    return () => {
      rows.disconnect()
      size.disconnect()
    }
  }, [])

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-2 top-0 rounded-md bg-(--item-highlight) opacity-0 data-shown:opacity-100 data-shown:transition-[translate,height] data-shown:duration-150 data-shown:ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:data-shown:transition-none"
    />
  )
}

export type CommandMenuContentProps = Styled<ComponentProps<typeof DialogContent>> & {
  /** Names the menu and its search for screen readers. */
  label?: string
  placeholder?: string
  /** Shown when nothing matches. */
  empty?: ReactNode
  /** Runs when something is picked, with its value. */
  onAction?: (value: string) => void
  /** How typing narrows the list. `false` keeps everything, for results your server already filtered. */
  filter?: ComponentProps<typeof Command>["filter"]
  /** Follows the search, like to fetch results. */
  onQueryChange?: (query: string) => void
}

export function CommandMenuContent({
  label = "Search",
  placeholder = "Search…",
  empty = "Nothing found.",
  onAction,
  filter,
  onQueryChange,
  className,
  children,
  ...props
}: CommandMenuContentProps) {
  const close = use(CloseMenu)
  return (
    <>
      <DialogBackdrop className="fixed inset-0 bg-(--surface-blur) backdrop-blur-sm transition-opacity duration-200 data-ending-style:duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0" />
      <DialogContent
        {...props}
        className={cn(
          // Held by its top edge, so the search stays still while the results under it come and go.
          "fixed inset-x-5 top-[max(1.25rem,12dvh)] mx-auto flex max-h-[min(28rem,calc(88dvh-1.25rem-var(--keyboard-inset,0px)))] max-w-140 flex-col overflow-hidden rounded-xl border border-primary bg-(--surface-blur) text-foreground outline-none backdrop-blur-xl",
          "origin-top transition-[opacity,scale] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]",
          "data-ending-style:scale-98 data-ending-style:opacity-0 data-ending-style:duration-150 data-starting-style:scale-98 data-starting-style:opacity-0",
          "motion-reduce:data-ending-style:scale-100 motion-reduce:data-starting-style:scale-100",
          className,
        )}
      >
        <DialogTitle className="sr-only">{label}</DialogTitle>
        <Command
          className="flex min-h-0 flex-col"
          filter={filter}
          onQueryChange={onQueryChange}
          onAction={(value) => {
            onAction?.(value)
            close()
          }}
        >
          <div className="flex shrink-0 items-center gap-3 border-b border-(--glass-border) px-4.5">
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 shrink-0 text-muted-foreground" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
              <path d="M17 17L21 21" />
              <path d="M19 11C19 6.58172 15.4183 3 11 3C6.58172 3 3 6.58172 3 11C3 15.4183 6.58172 19 11 19C15.4183 19 19 15.4183 19 11Z" />
            </svg>
            <CommandInput
              aria-label={label}
              placeholder={placeholder}
              className="h-14 w-full min-w-0 bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground"
            />
          </div>
          <CommandEmpty className="text-center text-sm text-muted-foreground data-empty:px-6 data-empty:py-10">{empty}</CommandEmpty>
          <CommandList className="relative min-h-0 overflow-y-auto overscroll-contain scroll-py-2 p-2 empty:p-0">
            <Highlight />
            {children}
          </CommandList>
        </Command>
      </DialogContent>
    </>
  )
}

export type CommandMenuGroupProps = Styled<ComponentProps<typeof CommandGroup>> & { label?: ReactNode }

/** Rows under a label. It leaves when none of them match. */
export function CommandMenuGroup({ label, className, children, ...props }: CommandMenuGroupProps) {
  return (
    <CommandGroup {...props} className={cn("not-first-of-type:mt-1", className)}>
      {label && <CommandGroupLabel className="px-3 pt-2.5 pb-1.5 text-xs leading-normal font-medium text-muted-foreground">{label}</CommandGroupLabel>}
      {children}
    </CommandGroup>
  )
}

export type CommandMenuItemProps = Styled<ComponentProps<typeof CommandItem>> & {
  /** An icon before the label. */
  icon?: ReactNode
  /** A quiet word at the end of the row, like where it leads. */
  hint?: ReactNode
}

/** Something to do, or a page with `render={<a href="…" />}`. The letters that match the search light up. */
export function CommandMenuItem({ icon, hint, className, children, shortcut, label, ...props }: CommandMenuItemProps) {
  return (
    <CommandItem
      {...props}
      shortcut={shortcut}
      label={label ?? (typeof children === "string" ? children : undefined)}
      className={cn(
        "relative flex min-h-11 cursor-default items-center gap-3 rounded-md px-3 py-2 text-sm leading-[1.4] text-muted-foreground no-underline outline-none select-none data-highlighted:text-foreground data-highlighted:outline-hidden data-highlighted:forced-colors:-outline-offset-2 data-[disabled]:opacity-50 data-pending:opacity-50",
        className,
      )}
    >
      {icon && <CommandItemIcon className="inline-flex shrink-0 [&_svg]:size-4.5">{icon}</CommandItemIcon>}
      {typeof children === "string" ? (
        <CommandItemText className="min-w-0 truncate text-foreground [&_mark]:bg-transparent [&_mark]:font-bold [&_mark]:text-primary" />
      ) : (
        children
      )}
      {hint && <span className={cn(KEYS, "ml-auto shrink-0 pl-4")}>{hint}</span>}
      {shortcut && <CommandShortcut className={cn(KEYS, "shrink-0", hint ? "" : "ml-auto pl-4")} />}
    </CommandItem>
  )
}
