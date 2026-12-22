import type { Metadata } from "next"
import { RoadmapDemo, TimelineDemo } from "@/components/demos/timeline-demo"
import { CodeBlock } from "@/components/docs/code-block"
import { ItemPage } from "@/components/docs/component-page"
import { Code, Subsection } from "@/components/docs/doc-page"
import { Preview } from "@/components/docs/preview"

const DESCRIPTION = "Events in order, on a line: a changelog, a CV, an order's progress. The line fills behind what's done."

export const metadata: Metadata = { title: "Timeline", description: DESCRIPTION }

export default function TimelinePage() {
  return (
    <ItemPage
      name="timeline"
      title="Timeline"
      description={DESCRIPTION}
      tags={["UI SDK", "shadcn registry"]}
      lead="For things that happened, or will, in order. For steps people take themselves, like an install guide, use Steps."
      preview={<TimelineDemo />}
      previewCode={`<Timeline aria-label="Order 4821">
  <TimelineItem status="complete">
    <TimelineMarker />
    <TimelineConnector />
    <TimelineTitle>Order placed</TimelineTitle>
    <TimelineTime dateTime="2026-12-14T09:12">14 Dec, 9:12</TimelineTime>
    <TimelineDescription>Two prints, A3, on matte paper.</TimelineDescription>
  </TimelineItem>
  <TimelineItem status="current">…</TimelineItem>
  <TimelineItem status="upcoming">…</TimelineItem>
</Timeline>`}
      install="It lands in components/ily2a/timeline.tsx and installs UI SDK for you."
      usage={`import {
  Timeline,
  TimelineConnector,
  TimelineDescription,
  TimelineItem,
  TimelineMarker,
  TimelineTime,
  TimelineTitle,
} from "@/components/ily2a/timeline"

export function Experience() {
  return (
    <Timeline aria-label="Experience">
      <TimelineItem>
        <TimelineMarker />
        <TimelineConnector />
        <TimelineTitle>Design engineer, Northwind</TimelineTitle>
        <TimelineTime dateTime="2024">2024 to now</TimelineTime>
        <TimelineDescription>The design system, and the checkout it runs.</TimelineDescription>
      </TimelineItem>
      <TimelineItem>
        <TimelineMarker />
        <TimelineConnector />
        <TimelineTitle>Product designer, Fable & Co</TimelineTitle>
        <TimelineTime dateTime="2021">2021 to 2024</TimelineTime>
        <TimelineDescription>Onboarding for a banking app.</TimelineDescription>
      </TimelineItem>
    </Timeline>
  )
}`}
      usageLabel="components/experience.tsx"
      propsLead="Every part takes the props of the UI SDK Timeline part it's built on."
      props={[
        { name: "aria-label", type: "string", default: "–", description: "On Timeline: names the list, like Activity. Required." },
        { name: "orientation", type: '"vertical" | "horizontal"', default: '"vertical"', description: "On Timeline: a column, or a row like a roadmap." },
        { name: "status", type: '"complete" | "current" | "upcoming"', default: "–", description: "On TimelineItem: where it stands in a process. Complete fills the line after it; current gets a halo." },
        { name: "value", type: "string", default: "–", description: "On TimelineItem: names it, for a controller's focus()." },
        { name: "dateTime", type: "string", default: "–", description: "On TimelineTime: the date for machines, while the words stay yours." },
        { name: "children", type: "ReactNode", default: "–", description: "On TimelineMarker: an icon, for a tile in place of the dot." },
      ]}
      a11y={
        <>
          <li>It&apos;s a named list of events. Each one is named by its title and described by its time and what happened.</li>
          <li>The events are one tab stop. The arrow keys move between them, Home and End go to the ends, and Tab moves on to the links inside one.</li>
          <li>The current event says it&apos;s the current step, and Tab lands on it first.</li>
          <li>The dot and the line are hidden. In Windows High Contrast, they take the system&apos;s colours.</li>
          <li>With reduced motion on, the line fills at once.</li>
        </>
      }
    >
      <Subsection title="A row" lead={<>With <Code>orientation=&quot;horizontal&quot;</Code>, for a roadmap. Left and Right move between events.</>}>
        <Preview
          label="Roadmap example"
          code={
            <CodeBlock
              code={`<Timeline aria-label="Roadmap" orientation="horizontal">
  <TimelineItem>
    <TimelineMarker />
    <TimelineConnector />
    <TimelineTitle>Research</TimelineTitle>
    <TimelineTime dateTime="2027-01">January</TimelineTime>
    <TimelineDescription>Twelve interviews, and a map of where people get stuck.</TimelineDescription>
  </TimelineItem>
  …
</Timeline>`}
              lang="tsx"
              label="roadmap.tsx"
            />
          }
        >
          <RoadmapDemo />
        </Preview>
      </Subsection>
    </ItemPage>
  )
}
