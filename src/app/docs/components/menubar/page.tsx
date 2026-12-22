import type { Metadata } from "next"
import { MenubarDemo } from "@/components/demos/menubar-demo"
import { ItemPage } from "@/components/docs/component-page"

const DESCRIPTION = "An app's menus in a row, like File, Edit and View. A thumb slides under the open one as you move along."

export const metadata: Metadata = { title: "Menubar", description: DESCRIPTION }

export default function MenubarPage() {
  return (
    <ItemPage
      name="menubar"
      title="Menubar"
      description={DESCRIPTION}
      popup
      lead="For a web app with as many commands as a desktop one: an editor, a design tool, a dashboard. Once a menu is open, moving to the next name opens its menu. The menus are the Dropdown menu's."
      preview={<MenubarDemo />}
      previewCode={`<Menubar aria-label="Editor">
  <MenubarMenu>
    <MenubarTrigger>File</MenubarTrigger>
    <MenubarContent>
      <MenubarItem shortcut="mod+n">New file</MenubarItem>
      <MenubarSub>
        <MenubarSubTrigger>Open recent</MenubarSubTrigger>
        <MenubarSubContent>
          <MenubarItem>hero.pen</MenubarItem>
        </MenubarSubContent>
      </MenubarSub>
      <MenubarSeparator />
      <MenubarItem shortcut="mod+s">Save</MenubarItem>
    </MenubarContent>
  </MenubarMenu>
  <MenubarMenu>
    <MenubarTrigger>View</MenubarTrigger>
    <MenubarContent>
      <MenubarCheckboxItem value="grid" defaultChecked>Grid</MenubarCheckboxItem>
      <MenubarRadioGroup defaultValue="100">
        <MenubarRadioItem value="50">50%</MenubarRadioItem>
        <MenubarRadioItem value="100">100%</MenubarRadioItem>
      </MenubarRadioGroup>
    </MenubarContent>
  </MenubarMenu>
</Menubar>`}
      previewClassName="min-h-90 items-start"
      install="It lands in components/ily2a/menubar.tsx, brings the Dropdown menu for its menus and the Toggle for its thumb, and installs Motion and UI SDK for you."
      usage={`"use client"

import { Menubar, MenubarContent, MenubarItem, MenubarMenu, MenubarTrigger } from "@/components/ily2a/menubar"

export function EditorMenus({ onNew, onUndo }: { onNew: () => void; onUndo: () => void }) {
  return (
    <Menubar aria-label="Editor">
      <MenubarMenu>
        <MenubarTrigger>File</MenubarTrigger>
        <MenubarContent>
          <MenubarItem shortcut="mod+n" onClick={onNew}>New file</MenubarItem>
        </MenubarContent>
      </MenubarMenu>
      <MenubarMenu>
        <MenubarTrigger>Edit</MenubarTrigger>
        <MenubarContent>
          <MenubarItem shortcut="mod+z" onClick={onUndo}>Undo</MenubarItem>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  )
}`}
      usageLabel="components/editor-menus.tsx"
      propsLead={<>Also takes UI SDK&apos;s Menubar props: orientation, loop, disabled, modal. The items take the Dropdown menu&apos;s: icon, shortcut, destructive, disabled.</>}
      props={[
        { name: "aria-label", type: "string", default: "–", description: "Names the bar, like \"Editor\"." },
        { name: "size", type: '"sm" | "default" | "lg"', default: '"default"', description: "36, 44 or 56px tall." },
        { name: "orientation", type: '"horizontal" | "vertical"', default: '"horizontal"', description: "A column of menus. Up and Down move between them then." },
        { name: "shortcut", type: "string", default: "–", description: "On an item: its keys, like \"mod+s\", shown as ⌘S on a Mac and Ctrl+S elsewhere. Your app listens for them." },
      ]}
      a11y={
        <>
          <li>The WAI-ARIA menubar pattern: one Tab stop, Left and Right between menus, Down or Enter to open one, Escape to close it and go back.</li>
          <li>With a menu open, Left and Right open the next menu, and a letter finds an item by its name.</li>
          <li>A shortcut is read with its item, through aria-keyshortcuts. It&apos;s a hint: the keys are yours to handle.</li>
          <li>In Windows High Contrast, the thumb gives way to an outline on the open menu&apos;s name.</li>
          <li>With reduced motion on, the thumb moves at once and the menus fade instead of growing.</li>
        </>
      }
    />
  )
}
