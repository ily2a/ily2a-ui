import type { Metadata } from "next"
import { ContextMenuDemo } from "@/components/demos/context-menu-demo"
import { ItemPage } from "@/components/docs/component-page"

const DESCRIPTION = "The same menu as the dropdown, opened with a right-click or a long press."

export const metadata: Metadata = { title: "Context menu", description: DESCRIPTION }

export default function ContextMenuPage() {
  return (
    <ItemPage
      name="context-menu"
      title="Context menu"
      description={DESCRIPTION}
      popup
      lead="For actions on a thing, where there is no button to press. The items are the Dropdown menu's."
      preview={<ContextMenuDemo />}
      previewCode={`<ContextMenu>
  <ContextMenuTrigger className="flex h-36 items-center justify-center rounded-xl border border-dashed">
    Right-click here
  </ContextMenuTrigger>
  <ContextMenuContent>
    <ContextMenuItem>Back</ContextMenuItem>
    <ContextMenuItem disabled>Forward</ContextMenuItem>
    <ContextMenuItem>Reload</ContextMenuItem>
    <ContextMenuSeparator />
    <ContextMenuItem destructive>Delete</ContextMenuItem>
  </ContextMenuContent>
</ContextMenu>`}
      install="It lands in components/ily2a/context-menu.tsx and brings the Dropdown menu with it. The area is yours to style. The dashed box in the preview is a class on the trigger."
      usage={`"use client"

import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@/components/ily2a/context-menu"

export function Note({ title }: { title: string }) {
  return (
    <ContextMenu>
      <ContextMenuTrigger className="rounded-xl border p-4">{title}</ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuItem onSelect={() => rename(title)}>Rename</ContextMenuItem>
        <ContextMenuItem destructive onSelect={() => remove(title)}>Delete</ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  )
}`}
      usageLabel="components/note.tsx"
      propsLead="These go on the area you right-click. The items take the Dropdown menu's props: icon, destructive, shortcut, and the rest."
      props={[
        { name: "tabIndex", type: "number", default: "0", description: "A tab stop, so Shift+F10 and the context-menu key can open it. Pass -1 to leave the area out of the tab order." },
        { name: "disabled", type: "boolean", default: "false", description: "A right-click here shows the browser menu instead." },
      ]}
      a11y={
        <>
          <li>A right-click or a long press opens it at the pointer. A click follows whatever is in the area, and does not open the menu.</li>
          <li>Focus the area and press Shift+F10, or the context-menu key. Arrow keys, typing and Escape then work as they do on the Dropdown menu.</li>
          <li>Right-clicking somewhere else in the same area moves the open menu there.</li>
          <li>On a phone it stays a menu. The Dialog is the one that becomes a sheet.</li>
          <li>With reduced motion on, it fades instead of growing.</li>
        </>
      }
    />
  )
}
