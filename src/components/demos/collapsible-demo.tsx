import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@/registry/collapsible/collapsible"

export function CollapsibleDemo() {
  return (
    <Collapsible className="max-w-sm">
      <CollapsibleTrigger>Show the files</CollapsibleTrigger>
      <CollapsiblePanel>The files land in your project, and you can change them.</CollapsiblePanel>
    </Collapsible>
  )
}
