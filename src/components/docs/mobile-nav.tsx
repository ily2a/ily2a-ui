"use client"

import { useState } from "react"
import {
  Drawer,
  DrawerBackdrop,
  DrawerClose,
  DrawerContent,
  DrawerTitle,
  DrawerTrigger,
} from "@ui-sdk/react/drawer"
import { IconButton } from "@/components/docs/icon-button"
import { CloseIcon, MenuIcon } from "@/components/docs/icons"
import { SideNav } from "@/components/docs/side-nav"

export function MobileNav() {
  const [open, setOpen] = useState(false)
  return (
    <Drawer open={open} onOpenChange={setOpen} side="start">
      <DrawerTrigger render={<IconButton aria-label="Open menu" />}>
        <MenuIcon />
      </DrawerTrigger>
      <DrawerBackdrop className="bg-scrim" />
      <DrawerContent className="flex h-full w-72 max-w-[85vw] flex-col gap-8 overflow-y-auto overscroll-contain border-r border-glass-border bg-card p-6">
        <div className="flex items-center justify-between">
          <DrawerTitle className="heading-article">Menu</DrawerTitle>
          <DrawerClose render={<IconButton aria-label="Close menu" />}>
            <CloseIcon />
          </DrawerClose>
        </div>
        <SideNav onNavigate={() => setOpen(false)} />
      </DrawerContent>
    </Drawer>
  )
}
