import type { Metadata } from "next"
import { ToolbarDemo } from "@/components/demos/toolbar-demo"
import { ItemPage } from "@/components/docs/component-page"

const DESCRIPTION = "Buttons, toggles and menus in one bar, with one tab stop: the arrow keys move between them."

export const metadata: Metadata = { title: "Toolbar", description: DESCRIPTION }

export default function ToolbarPage() {
  return (
    <ItemPage
      name="toolbar"
      title="Toolbar"
      description={DESCRIPTION}
      tags={["UI SDK", "shadcn registry"]}
      lead="For an editor's controls, a canvas's tools, a table's actions: many small controls that would be a long walk with Tab. The toggles are the Toggle group's, and a button can open a Dropdown menu. For two or three actions side by side, use the Button group."
      preview={<ToolbarDemo />}
      previewCode={`<Toolbar aria-label="Formatting">
  <ToolbarGroup aria-label="History">
    <ToolbarButton aria-label="Undo"><UndoIcon /></ToolbarButton>
    <ToolbarButton aria-label="Redo" disabled><RedoIcon /></ToolbarButton>
  </ToolbarGroup>
  <ToolbarSeparator />
  <ToolbarToggleGroup multiple aria-label="Style" defaultValue={["bold"]}>
    <Toggle value="bold" aria-label="Bold"><BoldIcon /></Toggle>
    <Toggle value="italic" aria-label="Italic"><ItalicIcon /></Toggle>
  </ToolbarToggleGroup>
  <ToolbarSeparator />
  <DropdownMenu>
    <ToolbarButton render={<DropdownMenuTrigger />}>Insert</ToolbarButton>
    <DropdownMenuContent>
      <DropdownMenuItem>Link</DropdownMenuItem>
      <DropdownMenuItem>Image</DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
</Toolbar>`}
      previewClassName="min-h-60 items-start"
      install="It lands in components/ily2a/toolbar.tsx, brings the Toggle for its toggle groups, and installs UI SDK for you. For a menu in it, add the Dropdown menu too."
      usage={`"use client"

import { Toggle } from "@/components/ily2a/toggle"
import { Toolbar, ToolbarButton, ToolbarSeparator, ToolbarToggleGroup } from "@/components/ily2a/toolbar"

export function Tools({ onSave }: { onSave: () => void }) {
  return (
    <Toolbar aria-label="Canvas">
      <ToolbarToggleGroup aria-label="Tool" defaultValue={["select"]}>
        <Toggle value="select">Select</Toggle>
        <Toggle value="draw">Draw</Toggle>
        <Toggle value="text">Text</Toggle>
      </ToolbarToggleGroup>
      <ToolbarSeparator />
      <ToolbarButton onClick={onSave}>Save</ToolbarButton>
    </Toolbar>
  )
}`}
      usageLabel="components/tools.tsx"
      propsLead={<>Also takes UI SDK&apos;s Toolbar props: orientation, loop, disabled. ToolbarButton, ToolbarLink and ToolbarGroup take disabled too, and ToolbarToggleGroup takes the Toggle group&apos;s props.</>}
      props={[
        { name: "aria-label", type: "string", default: "–", description: "Names the toolbar, like \"Formatting\". Required." },
        { name: "size", type: '"sm" | "default" | "lg"', default: '"default"', description: "36, 44 or 56px tall. Its buttons and toggle groups follow." },
        { name: "orientation", type: '"horizontal" | "vertical"', default: '"horizontal"', description: "A column, like a canvas's tools. Up and Down move along it then." },
        { name: "render", type: "ReactElement", default: "–", description: "On a ToolbarButton: a menu's trigger, to open the menu from it." },
      ]}
      a11y={
        <>
          <li>The WAI-ARIA toolbar pattern: one Tab stop, then the arrow keys between controls, and Home and End to the first and last.</li>
          <li>Moving never presses a toggle. Space or Enter does.</li>
          <li>A disabled control stays reachable, so you can hear it&apos;s there and off.</li>
          <li>A button that opens a menu opens it with Enter, Space or the Down arrow, and focus comes back to it when the menu closes.</li>
          <li>Name a button that only has an icon with aria-label, and a toggle group too.</li>
        </>
      }
    />
  )
}
