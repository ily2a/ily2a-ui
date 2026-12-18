"use client"

import { MenuContextTrigger } from "@ui-sdk/react/menu"
import type { ComponentProps } from "react"
import { cn } from "@/lib/utils"
import {
  DropdownMenu,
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

export const ContextMenu = DropdownMenu
export const ContextMenuContent = DropdownMenuContent
export const ContextMenuItem = DropdownMenuItem
export const ContextMenuCheckboxItem = DropdownMenuCheckboxItem
export const ContextMenuRadioGroup = DropdownMenuRadioGroup
export const ContextMenuRadioItem = DropdownMenuRadioItem
export const ContextMenuGroup = DropdownMenuGroup
export const ContextMenuLabel = DropdownMenuLabel
export const ContextMenuSeparator = DropdownMenuSeparator
export const ContextMenuSub = DropdownMenuSub
export const ContextMenuSubTrigger = DropdownMenuSubTrigger
export const ContextMenuSubContent = DropdownMenuSubContent

const AREA = "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"

type ContextMenuTriggerProps = ComponentProps<typeof MenuContextTrigger>

// A tab stop, so Shift+F10 and the context-menu key can open it. Pass -1 to leave it out.
export function ContextMenuTrigger({ className, tabIndex = 0, ...props }: ContextMenuTriggerProps) {
  return <MenuContextTrigger {...props} tabIndex={tabIndex} className={cn(AREA, className)} />
}
