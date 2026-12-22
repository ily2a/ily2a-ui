import type { Metadata } from "next"
import { CodeBlock } from "@/components/docs/code-block"
import { ItemPage } from "@/components/docs/component-page"
import { Subsection } from "@/components/docs/doc-page"
import { Preview } from "@/components/docs/preview"
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/registry/tabs/tabs"

const DESCRIPTION = "Tabs that switch between panels, across or down. A thumb slides to the one you pick, whatever its width."

export const metadata: Metadata = { title: "Tabs", description: DESCRIPTION }

export default function TabsPage() {
  return (
    <ItemPage
      name="tabs"
      title="Tabs"
      description={DESCRIPTION}
      tags={["UI SDK", "shadcn registry"]}
      lead="The portfolio's Web / Mobile switch, for any number of tabs. Every example on this site sits in one. For a choice that doesn't change what's shown, like text alignment, use the Toggle."
      preview={
        <Tabs defaultValue="design" className="w-full max-w-90">
          <TabsList aria-label="Process">
            <TabsTab value="design">Design</TabsTab>
            <TabsTab value="build">Build it</TabsTab>
            <TabsTab value="ship">Ship</TabsTab>
          </TabsList>
          <TabsPanel value="design" className="text-md text-muted-foreground">Draw it until it&apos;s obvious.</TabsPanel>
          <TabsPanel value="build" className="text-md text-muted-foreground">Then make it move like it should.</TabsPanel>
          <TabsPanel value="ship" className="text-md text-muted-foreground">Then let people break it.</TabsPanel>
        </Tabs>
      }
      previewCode={`<Tabs defaultValue="design">
  <TabsList aria-label="Process">
    <TabsTab value="design">Design</TabsTab>
    <TabsTab value="build">Build it</TabsTab>
    <TabsTab value="ship">Ship</TabsTab>
  </TabsList>
  <TabsPanel value="design">Draw it until it's obvious.</TabsPanel>
  <TabsPanel value="build">Then make it move like it should.</TabsPanel>
  <TabsPanel value="ship">Then let people break it.</TabsPanel>
</Tabs>`}
      install="It lands in components/ily2a/tabs.tsx and installs UI SDK for you."
      usage={`import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/ily2a/tabs"

export default function Page() {
  return (
    <Tabs>
      <TabsList aria-label="Account">
        <TabsTab value="profile">Profile</TabsTab>
        <TabsTab value="billing">Billing</TabsTab>
      </TabsList>
      <TabsPanel value="profile">…</TabsPanel>
      <TabsPanel value="billing">…</TabsPanel>
    </Tabs>
  )
}`}
      usageLabel="app/account/page.tsx"
      propsLead="These go on Tabs. Each TabsTab and TabsPanel takes a value that pairs them, and a tab can be disabled. The rest of UI SDK's Tabs props work too."
      props={[
        { name: "defaultValue", type: "string", default: "the first tab", description: "The tab picked at first." },
        { name: "value", type: "string", default: "–", description: "The picked tab, when you control it. Pair it with onValueChange." },
        { name: "orientation", type: '"horizontal" | "vertical"', default: '"horizontal"', description: "vertical stacks the tabs beside their panel." },
        { name: "activation", type: '"automatic" | "manual"', default: '"automatic"', description: "manual waits for Enter or Space after the arrow keys, for panels that are slow to load." },
      ]}
      a11y={
        <>
          <li>The WAI-ARIA tabs pattern: Tab reaches the picked tab, arrow keys move between them, Home and End jump to the ends.</li>
          <li>Name the list with aria-label.</li>
          <li>With too many tabs for the width, the list scrolls sideways and keeps the focused one in view.</li>
          <li>With reduced motion on, the thumb jumps instead of sliding.</li>
        </>
      }
    >
      <Subsection title="Vertical" lead="The thumb slides down as well as across.">
        <Preview
          label="Vertical example"
          code={<CodeBlock code={`<Tabs orientation="vertical">…</Tabs>`} lang="tsx" label="settings.tsx" />}
        >
          <Tabs orientation="vertical" className="w-full max-w-90">
            <TabsList aria-label="Settings">
              <TabsTab value="profile">Profile</TabsTab>
              <TabsTab value="notifications">Notifications</TabsTab>
              <TabsTab value="team" disabled>Team</TabsTab>
            </TabsList>
            <TabsPanel value="profile" className="text-md text-muted-foreground">Your name and your face.</TabsPanel>
            <TabsPanel value="notifications" className="text-md text-muted-foreground">What gets to interrupt you.</TabsPanel>
            <TabsPanel value="team" className="text-md text-muted-foreground">Nobody yet.</TabsPanel>
          </Tabs>
        </Preview>
      </Subsection>
    </ItemPage>
  )
}
