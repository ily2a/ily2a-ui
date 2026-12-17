import type { ReactNode } from "react"
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/registry/tabs/tabs"
import { cn } from "@/lib/utils"

interface PreviewProps {
  /** Names the tab list for screen readers, like "Variants example". */
  label: string
  /** The rendered code block for the Code tab. */
  code: ReactNode
  /** The Agents tab, an AgentPrompt. Only on a component's main preview: it would be the same on each example. */
  agents?: ReactNode
  className?: string
  children: ReactNode
}

export function Preview({ label, code, agents, className, children }: PreviewProps) {
  return (
    <Tabs defaultValue="preview" className="items-stretch">
      <TabsList aria-label={label}>
        <TabsTab value="preview">Preview</TabsTab>
        <TabsTab value="code">Code</TabsTab>
        {agents && <TabsTab value="agents">Agents</TabsTab>}
      </TabsList>
      <TabsPanel
        value="preview"
        className={cn(
          "flex min-h-50 flex-wrap items-center justify-center gap-3 rounded-card border border-glass-border bg-glass-bg p-8",
          className,
        )}
      >
        {children}
      </TabsPanel>
      <TabsPanel value="code">{code}</TabsPanel>
      {agents && <TabsPanel value="agents">{agents}</TabsPanel>}
    </Tabs>
  )
}

/** One labelled example inside a preview, like a variant and its name. */
export function Cell({ label, children }: { label: string; children: ReactNode }) {
  return (
    <figure className="flex flex-col items-center gap-3">
      {children}
      <figcaption className="font-mono text-13 text-muted-foreground">{label}</figcaption>
    </figure>
  )
}
