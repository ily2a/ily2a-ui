"use client"

import { Button } from "@/registry/button/button"
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerTitle,
  DrawerTrigger,
} from "@/registry/drawer/drawer"

export function DrawerDemo() {
  return (
    <Drawer side="right">
      <DrawerTrigger render={<Button variant="glass" />}>Filters</DrawerTrigger>
      <DrawerContent>
        <DrawerTitle>Filters</DrawerTitle>
        <DrawerDescription>Narrow the list.</DrawerDescription>
        <DrawerBody>
          <p>Drafts, archived, and anything you shared.</p>
        </DrawerBody>
        <DrawerFooter>
          <DrawerClose render={<Button variant="glass" />}>Reset</DrawerClose>
          <DrawerClose render={<Button />}>Done</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
