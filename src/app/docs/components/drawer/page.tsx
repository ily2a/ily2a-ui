import type { Metadata } from "next"
import { DrawerDemo } from "@/components/demos/drawer-demo"
import { ItemPage } from "@/components/docs/component-page"

const DESCRIPTION = "A frosted sheet from the edge of the screen. It stays a sheet on a desktop, and you can drag it back."

export const metadata: Metadata = { title: "Drawer", description: DESCRIPTION }

export default function DrawerPage() {
  return (
    <ItemPage
      name="drawer"
      title="Drawer"
      description={DESCRIPTION}
      tags={["UI SDK", "shadcn registry"]}
      popup
      lead="For a panel that stays beside the page: filters, a cart, the detail of a row. For a question in the middle of the page, use the Dialog."
      preview={<DrawerDemo />}
      previewCode={`<Drawer side="right">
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
</Drawer>`}
      install="It lands in components/ily2a/drawer.tsx and installs UI SDK for you. The trigger and the buttons inside take any button. Leave side out and it comes from the bottom."
      usage={`"use client"

import { Button } from "@/components/ily2a/button"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ily2a/drawer"

export function Filters() {
  return (
    <Drawer side="right">
      <DrawerTrigger render={<Button variant="glass" />}>Filters</DrawerTrigger>
      <DrawerContent>
        <DrawerTitle>Filters</DrawerTitle>
        <DrawerDescription>Narrow the list.</DrawerDescription>
        <DrawerFooter>
          <DrawerClose render={<Button />} onClick={() => apply()}>Done</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}`}
      usageLabel="components/filters.tsx"
      propsLead="These go on Drawer, except closeLabel, which goes on DrawerContent. Every part takes the props of the UI SDK Drawer part it's built on."
      props={[
        { name: "side", type: '"bottom" | "top" | "left" | "right" | "start" | "end"', default: '"bottom"', description: "The edge it comes from. start and end follow the writing direction." },
        { name: "open", type: "boolean", default: "–", description: "Controls it, with onOpenChange. Leave both out and it looks after itself." },
        { name: "dismissible", type: "boolean", default: "true", description: "Whether Escape, a press outside or a drag can close it. The close button always can." },
        { name: "closeLabel", type: "string", default: '"Close"', description: "Names the close button, in your language." },
      ]}
      a11y={
        <>
          <li>The WAI-ARIA modal dialog pattern: focus moves in, stays in, and goes back to the button that opened it. Escape closes it.</li>
          <li>DrawerTitle names it and DrawerDescription describes it. Always give it a title.</li>
          <li>The close button stays, so nobody has to drag. Dragging toward the edge closes it too.</li>
          <li>A list inside scrolls first. Once it is at the top, the same drag moves the sheet.</li>
          <li>With reduced motion on, it fades instead of sliding.</li>
        </>
      }
    />
  )
}
