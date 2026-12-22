"use client"

import { Menu, MenuTrigger } from "@ui-sdk/react/menu"
import { Menubar as SdkMenubar } from "@ui-sdk/react/menubar"
import { createContext, useContext, type ComponentProps, type ReactNode } from "react"
import {
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from "@/components/ily2a/dropdown-menu"
import { SlidingThumb } from "@/components/ily2a/toggle"
import { cn } from "@/lib/utils"

export type MenubarSize = "sm" | "default" | "lg"

// The bar is 36, 44 or 56px tall: a trigger is that, less the bar's edge and padding.
const sizes: Record<MenubarSize, string> = {
  sm: "h-7.5 px-2.5 text-sm",
  default: "h-9.5 px-3 text-sm",
  lg: "h-12.5 px-4 text-base",
}

const Size = createContext<MenubarSize>("default")

export type MenubarProps = Omit<ComponentProps<typeof SdkMenubar>, "className" | "children"> & {
  className?: string
  children?: ReactNode
  /** 36, 44 or 56px tall. */
  size?: MenubarSize
}

/** An app's menus in a row, with one tab stop. A thumb slides under the open one as you move along. */
export function Menubar({ size = "default", className, children, ...props }: MenubarProps) {
  return (
    <Size value={size}>
      <SdkMenubar
        {...props}
        className={cn(
          "relative isolate flex w-fit max-w-full items-center gap-0.5 rounded-lg border border-(--glass-border) bg-(--glass-bg) p-0.5",
          "data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch",
          className,
        )}
      >
        {/* A trigger says it's open with aria-expanded; the menu's own triggers come after it, so it's found first. */}
        <SlidingThumb on="aria-expanded" value="true" className="bg-(--item-highlight) shadow-none" />
        {children}
      </SdkMenubar>
    </Size>
  )
}

/** One menu of the bar: its trigger and its content. */
export const MenubarMenu = Menu

export type MenubarTriggerProps = Omit<ComponentProps<typeof MenuTrigger>, "className" | "children"> & {
  className?: string
  children?: ReactNode
}

/** The menu's name in the bar. It opens the menu. */
export function MenubarTrigger({ className, ...props }: MenubarTriggerProps) {
  const size = useContext(Size)
  return (
    <MenuTrigger
      {...props}
      className={cn(
        "inline-flex shrink-0 cursor-default items-center justify-center gap-2 rounded-md leading-[1.4] font-medium whitespace-nowrap text-muted-foreground outline-none select-none",
        "transition-colors duration-150 [@media(any-hover:hover)_and_(any-pointer:fine)]:hover:text-foreground data-[open]:text-foreground motion-reduce:transition-none",
        "focus-visible:outline-hidden focus-visible:forced-colors:-outline-offset-2 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
        // High Contrast drops the thumb, so the open one keeps an outline.
        "data-[open]:outline-hidden data-[open]:forced-colors:-outline-offset-2",
        "aria-disabled:cursor-not-allowed aria-disabled:opacity-50",
        sizes[size],
        className,
      )}
    />
  )
}

/** The menu that drops from its trigger: the Dropdown menu's, lined up with the trigger's start. */
export function MenubarContent({ align = "start", ...props }: ComponentProps<typeof DropdownMenuContent>) {
  return <DropdownMenuContent align={align} {...props} />
}

export const MenubarItem = DropdownMenuItem
export const MenubarCheckboxItem = DropdownMenuCheckboxItem
export const MenubarRadioGroup = DropdownMenuRadioGroup
export const MenubarRadioItem = DropdownMenuRadioItem
export const MenubarGroup = DropdownMenuGroup
export const MenubarLabel = DropdownMenuLabel
export const MenubarSeparator = DropdownMenuSeparator
export const MenubarSub = DropdownMenuSub
export const MenubarSubTrigger = DropdownMenuSubTrigger
export const MenubarSubContent = DropdownMenuSubContent
