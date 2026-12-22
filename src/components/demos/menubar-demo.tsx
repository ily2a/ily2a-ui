"use client"

import {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarGroup,
  MenubarItem,
  MenubarLabel,
  MenubarMenu,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
} from "@/registry/menubar/menubar"

export function MenubarDemo() {
  return (
    <Menubar aria-label="Editor">
      <MenubarMenu>
        <MenubarTrigger>File</MenubarTrigger>
        <MenubarContent>
          <MenubarItem shortcut="mod+n">New file</MenubarItem>
          <MenubarItem shortcut="mod+o">Open…</MenubarItem>
          <MenubarSub>
            <MenubarSubTrigger>Open recent</MenubarSubTrigger>
            <MenubarSubContent>
              <MenubarItem>hero.pen</MenubarItem>
              <MenubarItem>notes.md</MenubarItem>
            </MenubarSubContent>
          </MenubarSub>
          <MenubarSeparator />
          <MenubarItem shortcut="mod+s">Save</MenubarItem>
          <MenubarItem disabled>Export</MenubarItem>
        </MenubarContent>
      </MenubarMenu>
      <MenubarMenu>
        <MenubarTrigger>Edit</MenubarTrigger>
        <MenubarContent>
          <MenubarItem shortcut="mod+z">Undo</MenubarItem>
          <MenubarItem shortcut="mod+shift+z" disabled>Redo</MenubarItem>
          <MenubarSeparator />
          <MenubarItem shortcut="mod+x">Cut</MenubarItem>
          <MenubarItem shortcut="mod+c">Copy</MenubarItem>
          <MenubarItem shortcut="mod+v">Paste</MenubarItem>
        </MenubarContent>
      </MenubarMenu>
      <MenubarMenu>
        <MenubarTrigger>View</MenubarTrigger>
        <MenubarContent>
          <MenubarGroup>
            <MenubarLabel>Show</MenubarLabel>
            <MenubarCheckboxItem value="grid" defaultChecked>Grid</MenubarCheckboxItem>
            <MenubarCheckboxItem value="rulers">Rulers</MenubarCheckboxItem>
          </MenubarGroup>
          <MenubarSeparator />
          <MenubarGroup>
            <MenubarLabel>Zoom</MenubarLabel>
            <MenubarRadioGroup defaultValue="100">
              <MenubarRadioItem value="50">50%</MenubarRadioItem>
              <MenubarRadioItem value="100">100%</MenubarRadioItem>
              <MenubarRadioItem value="200">200%</MenubarRadioItem>
            </MenubarRadioGroup>
          </MenubarGroup>
        </MenubarContent>
      </MenubarMenu>
      <MenubarMenu>
        <MenubarTrigger>Help</MenubarTrigger>
        <MenubarContent>
          <MenubarItem shortcut="mod+/">Keyboard shortcuts</MenubarItem>
          <MenubarItem>What&apos;s new</MenubarItem>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  )
}
