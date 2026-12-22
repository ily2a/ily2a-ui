import type { Metadata } from "next"
import { ResizableDemo } from "@/components/demos/resizable-demo"
import { ItemPage } from "@/components/docs/component-page"

const DESCRIPTION = "Panels with a line between them that you drag, or move with the arrow keys. Enter folds away a panel that can."

export const metadata: Metadata = { title: "Resizable", description: DESCRIPTION }

export default function ResizablePage() {
  return (
    <ItemPage
      name="resizable"
      title="Resizable"
      description={DESCRIPTION}
      tags={["UI SDK", "shadcn registry"]}
      lead="For an editor beside its preview, a list beside its details, files beside the code. A drag follows your hand as it is; a key press or a double-click eases the panels there."
      preview={<ResizableDemo />}
      previewCode={`<Resizable>
  <ResizablePanel defaultSize={30} minSize={20} collapsible>Files</ResizablePanel>
  <ResizableHandle aria-label="Resize files" grip />
  <ResizablePanel minSize={40}>
    <Resizable orientation="vertical">
      <ResizablePanel defaultSize={65}>Editor</ResizablePanel>
      <ResizableHandle aria-label="Resize terminal" />
      <ResizablePanel>Terminal</ResizablePanel>
    </Resizable>
  </ResizablePanel>
</Resizable>`}
      install="It lands in components/ily2a/resizable.tsx and installs UI SDK for you. It fills its parent, so give that a height."
      usage={`"use client"

import { Resizable, ResizableHandle, ResizablePanel } from "@/components/ily2a/resizable"

export function Workspace() {
  return (
    <div className="h-dvh">
      <Resizable autoSaveId="workspace">
        <ResizablePanel id="list" defaultSize={35} minSize={25}>…</ResizablePanel>
        <ResizableHandle aria-label="Resize the list" />
        <ResizablePanel id="details">…</ResizablePanel>
      </Resizable>
    </div>
  )
}`}
      usageLabel="components/workspace.tsx"
      propsLead={<>Also takes UI SDK&apos;s Resizable props: layout, onLayoutChange, onLayoutCommit, step, autoSaveId, controller…</>}
      props={[
        { name: "orientation", type: '"horizontal" | "vertical"', default: '"horizontal"', description: "On Resizable. Side by side, or stacked." },
        { name: "defaultSize", type: 'number | "240px"', default: "an even share", description: "On a panel: where it starts, in percent or with a unit. The server draws it there." },
        { name: "minSize / maxSize", type: 'number | "240px"', default: "–", description: "On a panel: how small and how big it gets." },
        { name: "collapsible", type: "boolean", default: "false", description: "On a panel: it folds away past its minimum, or with Enter or a double-click on its handle." },
        { name: "aria-label", type: "string", default: "–", description: "On a handle: names it, like \"Resize files\". Required." },
        { name: "grip", type: "boolean", default: "false", description: "On a handle: a small bar in the middle, to show it can be dragged." },
      ]}
      a11y={
        <>
          <li>The WAI-ARIA window splitter pattern: each handle is a named separator you can focus, and its value is the size of the panel before it.</li>
          <li>The arrow keys move it, Shift with an arrow a bigger step, and Home and End as far as it goes. Enter folds a collapsible panel away and back.</li>
          <li>A folded panel&apos;s content leaves the tab order and the accessibility tree.</li>
          <li>The line lights up while you can take it and while you hold it. In Windows High Contrast it takes the system&apos;s colours.</li>
          <li>With reduced motion on, a key press moves the panels at once.</li>
        </>
      }
    />
  )
}
