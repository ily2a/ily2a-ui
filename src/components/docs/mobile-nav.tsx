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
import { PlatformFilter } from "@/components/docs/platform-switch"
import { SideNav } from "@/components/docs/side-nav"

export function MobileNav() {
  const [open, setOpen] = useState(false)
  return (
    <Drawer open={open} onOpenChange={setOpen} side="start">
      <DrawerTrigger render={<IconButton aria-label="Open menu" />}>
        <MenuIcon />
      </DrawerTrigger>
      <DrawerBackdrop className="bg-scrim" />
      <DrawerContent className="flex h-full w-72 max-w-[85vw] flex-col gap-6 border-r border-glass-border bg-card p-6 pb-0">
        <div className="flex items-center justify-between">
          <DrawerTitle className="heading-article">Menu</DrawerTitle>
          <DrawerClose render={<IconButton aria-label="Close menu" />}>
            <CloseIcon />
          </DrawerClose>
        </div>
        <PlatformFilter />
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pb-6">
          <SideNav onNavigate={() => setOpen(false)} />
        </div>
      </DrawerContent>
    </Drawer>
  )
}
