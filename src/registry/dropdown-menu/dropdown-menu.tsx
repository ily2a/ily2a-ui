"use client"

import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuItemIcon,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
} from "@ui-sdk/react/menu"
import { motion, useReducedMotion, type Transition } from "motion/react"
import type { ComponentProps, ReactNode } from "react"
import { cn } from "@/lib/utils"

const DRAW = { pathLength: { duration: 0.32, ease: [0.23, 1, 0.32, 1] as const }, opacity: { duration: 0 } }
const ERASE = { pathLength: { duration: 0.18, ease: [0.55, 0, 1, 0.45] as const }, opacity: { duration: 0, delay: 0.18 } }
const POP: Transition = { type: "spring", stiffness: 500, damping: 25 }

const POPUP = [
  "z-50 max-h-(--available-height) min-w-48 overflow-y-auto overscroll-contain rounded-lg border border-(--glass-border) bg-popover p-1 text-popover-foreground shadow-[0_8px_32px_var(--shadow-deep)] outline-none",
  // It grows out of its trigger, and leaves faster than it came.
  "origin-(--transform-origin) transition-[opacity,scale] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]",
  "data-ending-style:scale-97 data-ending-style:opacity-0 data-ending-style:duration-150 data-starting-style:scale-97 data-starting-style:opacity-0",
  "motion-reduce:transition-opacity motion-reduce:data-ending-style:scale-100 motion-reduce:data-starting-style:scale-100",
].join(" ")

const ITEM = [
  "relative flex min-h-9 cursor-default items-center gap-2.5 rounded-md px-2.5 py-1.5 text-sm leading-[1.4] text-foreground no-underline outline-none select-none",
  "data-[disabled]:opacity-50 data-highlighted:bg-(--item-highlight) data-[open]:bg-(--item-highlight)",
  "data-highlighted:outline-hidden data-highlighted:forced-colors:-outline-offset-2 data-[open]:outline-hidden data-[open]:forced-colors:-outline-offset-2",
  "data-destructive:text-destructive data-pending:opacity-50",
  "[&_[data-slot=menu-shortcut]]:ml-auto [&_[data-slot=menu-shortcut]]:pl-6 [&_[data-slot=menu-shortcut]]:text-xs [&_[data-slot=menu-shortcut]]:text-muted-foreground",
].join(" ")

const ICON = "inline-flex shrink-0 text-muted-foreground in-data-destructive:text-destructive [&_svg]:size-4.5"

type Styled<P> = Omit<P, "className" | "children"> & { className?: string; children?: ReactNode }

/** Holds the trigger and the content. */
export const DropdownMenu = Menu
/** The button that opens it. Pass your button as render. */
export const DropdownMenuTrigger = MenuTrigger
export const DropdownMenuGroup = MenuGroup
export const DropdownMenuRadioGroup = MenuRadioGroup
export const DropdownMenuSub = MenuSub

export type DropdownMenuContentProps = Styled<ComponentProps<typeof MenuContent>>

export function DropdownMenuContent({ className, sideOffset = 6, align = "start", ...props }: DropdownMenuContentProps) {
  return <MenuContent {...props} sideOffset={sideOffset} align={align} className={cn(POPUP, className)} />
}

export type DropdownMenuItemProps = Styled<ComponentProps<typeof MenuItem>> & {
  /** An icon before the label. */
  icon?: ReactNode
}

/** An action. `destructive` colours it, `shortcut` shows its keys. */
export function DropdownMenuItem({ icon, className, children, ...props }: DropdownMenuItemProps) {
  return (
    <MenuItem {...props} className={cn(ITEM, className)}>
      {icon && <MenuItemIcon className={ICON}>{icon}</MenuItemIcon>}
      {children}
    </MenuItem>
  )
}

// Hugeicons tick-02, a third bigger about its centre. It draws on when the item is turned on.
function Tick({ on }: { on: boolean }) {
  const reduced = useReducedMotion()
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-3.5 shrink-0 text-primary" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
      <motion.path
        d="M2.667 14.667L7.333 19.333L21.333 4.667"
        initial={false}
        animate={{ pathLength: on || reduced ? 1 : 0, pathSpacing: 1, opacity: on ? 1 : 0 }}
        transition={reduced ? { duration: 0 } : on ? DRAW : ERASE}
      />
    </svg>
  )
}

function Dot({ on }: { on: boolean }) {
  const reduced = useReducedMotion()
  return (
    <span aria-hidden="true" className="grid size-3.5 shrink-0 place-items-center">
      <motion.span
        className="size-1.5 rounded-full bg-primary"
        initial={false}
        animate={{ scale: on ? 1 : 0 }}
        transition={reduced ? { duration: 0 } : POP}
      />
    </span>
  )
}

export type DropdownMenuCheckboxItemProps = Styled<ComponentProps<typeof MenuCheckboxItem>>

/** A setting that turns on and off. The menu stays open. */
export function DropdownMenuCheckboxItem({ className, children, ...props }: DropdownMenuCheckboxItemProps) {
  return (
    <MenuCheckboxItem {...props} className={cn(ITEM, className)}>
      {(state) => (
        <>
          <Tick on={state.checked} />
          {children}
        </>
      )}
    </MenuCheckboxItem>
  )
}

export type DropdownMenuRadioItemProps = Styled<ComponentProps<typeof MenuRadioItem>>

/** One choice of a DropdownMenuRadioGroup. The menu stays open. */
export function DropdownMenuRadioItem({ className, children, ...props }: DropdownMenuRadioItemProps) {
  return (
    <MenuRadioItem {...props} className={cn(ITEM, className)}>
      {(state) => (
        <>
          <Dot on={state.checked} />
          {children}
        </>
      )}
    </MenuRadioItem>
  )
}

export type DropdownMenuLabelProps = Styled<ComponentProps<typeof MenuGroupLabel>>

/** Names the DropdownMenuGroup it's in. */
export function DropdownMenuLabel({ className, ...props }: DropdownMenuLabelProps) {
  return <MenuGroupLabel {...props} className={cn("px-2.5 pt-2 pb-1 text-xs leading-normal font-medium text-muted-foreground", className)} />
}

export type DropdownMenuSeparatorProps = Styled<ComponentProps<typeof MenuSeparator>>

export function DropdownMenuSeparator({ className, ...props }: DropdownMenuSeparatorProps) {
  return <MenuSeparator {...props} className={cn("mx-2.5 my-1 h-px bg-(--glass-border)", className)} />
}

export type DropdownMenuSubTriggerProps = Styled<ComponentProps<typeof MenuSubTrigger>> & {
  /** An icon before the label. */
  icon?: ReactNode
}

export function DropdownMenuSubTrigger({ icon, className, children, ...props }: DropdownMenuSubTriggerProps) {
  return (
    <MenuSubTrigger {...props} className={cn(ITEM, className)}>
      {icon && <MenuItemIcon className={ICON}>{icon}</MenuItemIcon>}
      {children}
      <svg aria-hidden="true" viewBox="0 0 24 24" className="ml-auto size-4 shrink-0 text-muted-foreground rtl:-scale-x-100" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
        <path d="M9.00005 6C9.00005 6 15 10.4189 15 12C15 13.5812 9 18 9 18" />
      </svg>
    </MenuSubTrigger>
  )
}

export type DropdownMenuSubContentProps = Styled<ComponentProps<typeof MenuSubContent>>

export function DropdownMenuSubContent({ className, sideOffset = 6, ...props }: DropdownMenuSubContentProps) {
  return <MenuSubContent {...props} sideOffset={sideOffset} className={cn(POPUP, className)} />
}
