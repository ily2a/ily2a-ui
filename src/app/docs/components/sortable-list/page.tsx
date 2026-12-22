import type { Metadata } from "next"
import { SortableListDemo } from "@/components/demos/sortable-list-demo"
import { ItemPage } from "@/components/docs/component-page"

const DESCRIPTION = "A list you put in order, by dragging an item or with the keyboard. The others glide out of its way."

export const metadata: Metadata = { title: "Sortable list", description: DESCRIPTION }

export default function SortableListPage() {
  return (
    <ItemPage
      name="sortable-list"
      title="Sortable list"
      description={DESCRIPTION}
      tags={["UI SDK", "shadcn registry"]}
      lead="For an order people choose: a play queue, a ranking, the steps of a flow. Drag an item into place, or focus it, press Space, move it with the arrow keys, and press Space again. It's built on UI SDK's reorder behaviour, which tells screen readers each step."
      preview={<SortableListDemo />}
      previewCode={`const [order, setOrder] = useState(["signal", "hours", "static", "moons", "tide"])

<SortableList aria-label="Up next" value={order} onValueChange={setOrder}>
  {(key) => (
    <SortableItem value={key}>
      <span className="flex-1">{tracks[key].title}</span>
      <span className="text-muted-foreground">{tracks[key].length}</span>
    </SortableItem>
  )}
</SortableList>`}
      install="It lands in components/ily2a/sortable-list.tsx and installs UI SDK for you."
      usage={`"use client"

import { useState } from "react"
import { SortableItem, SortableList } from "@/components/ily2a/sortable-list"

type Task = { id: string; title: string }

export function Priorities({ tasks, onReorder }: { tasks: Task[]; onReorder: (tasks: Task[]) => void }) {
  const byId = new Map(tasks.map((task) => [task.id, task]))
  return (
    <SortableList
      aria-label="Priorities"
      value={tasks.map((task) => task.id)}
      onValueChange={(ids) => onReorder(ids.map((id) => byId.get(id)!))}
    >
      {(id) => <SortableItem value={id}>{byId.get(id)!.title}</SortableItem>}
    </SortableList>
  )
}`}
      usageLabel="components/priorities.tsx"
      propsLead="The list keeps keys, and you keep what they stand for. It hears about a new order once, when an item drops. Each SortableItem takes a value, its key, and what to show."
      props={[
        { name: "aria-label", type: "string", default: "–", description: "Names the list, like \"Up next\"." },
        { name: "value", type: "string[]", default: "–", description: "The items' keys, in order. With onValueChange, the list follows it." },
        { name: "defaultValue", type: "string[]", default: "[]", description: "The order it starts in, when you don't keep it yourself." },
        { name: "onValueChange", type: "(value, details) => void", default: "–", description: "The new order, once an item drops. details.reason is \"drag\", \"move-key\", or \"imperative\", and details.cancel() puts it back." },
        { name: "children", type: "(key) => ReactNode", default: "–", description: "Renders a SortableItem from its key, in the order on screen." },
        { name: "instructions", type: "string", default: "in English", description: "Tells screen readers how to move an item, in your language." },
        { name: "message", type: "(message) => string", default: "in English", description: "What screen readers hear as an item is picked up, moves, and drops, in your language. Its type is grab, move, drop, or cancel." },
      ]}
      a11y={
        <>
          <li>It&apos;s a listbox with one tab stop, and each item says it&apos;s a sortable item. Until one is picked up, the up and down arrows move between items.</li>
          <li>Space or Enter picks the focused item up. The arrows, Home, and End move it, and Space or Enter drops it. Escape, or Tab, puts it back.</li>
          <li>Screen readers hear how to move an item when they reach it, then each step, like &quot;Picked up Slow Signal, position 1 of 5&quot;.</li>
          <li>A picked-up item lifts: a lighter fill and a deep shadow. Windows High Contrast drops both, so a bar in the system&apos;s highlight marks it there.</li>
          <li>Each item is an option, so it holds words and pictures, not buttons: a screen reader can&apos;t reach a control inside it.</li>
          <li>With reduced motion on, the items take their places at once, with no glide.</li>
        </>
      }
    />
  )
}
