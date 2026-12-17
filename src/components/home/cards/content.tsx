"use client"

import Link from "next/link"
import { StripedArt } from "@/components/demos/striped-art"
import { Accordion, AccordionItem } from "@/registry/accordion/accordion"
import { Badge } from "@/registry/badge/badge"
import { GlassCard } from "@/registry/glass-card/glass-card"
import { Kbd } from "@/registry/kbd/kbd"
import { ProjectCard } from "@/registry/project-card/project-card"
import { TableOfContents, type TocItem } from "@/registry/table-of-contents/table-of-contents"
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/registry/tabs/tabs"

const SECTIONS: TocItem[] = [
  { id: "components", title: "Try them here" },
  { id: "built-on", title: "Built on" },
]

export function TabsCard() {
  return (
    <Tabs defaultValue="design" className="w-full max-w-72 items-center text-center">
      <TabsList aria-label="Process">
        <TabsTab value="design">Design</TabsTab>
        <TabsTab value="build">Build it</TabsTab>
        <TabsTab value="ship">Ship</TabsTab>
      </TabsList>
      <TabsPanel value="design" className="text-md text-muted-foreground">Draw it until it&apos;s obvious.</TabsPanel>
      <TabsPanel value="build" className="text-md text-muted-foreground">Make it move like it should.</TabsPanel>
      <TabsPanel value="ship" className="text-md text-muted-foreground">Then let people break it.</TabsPanel>
    </Tabs>
  )
}

export function ContentsCard() {
  return (
    <TableOfContents items={SECTIONS} className="w-50" />
  )
}

export function GlassCardCard() {
  return (
    <GlassCard spotlight className="w-full max-w-80">
      <p className="heading-sub text-foreground">Move over me</p>
      <p className="text-body-card text-muted-foreground">The glow follows the pointer and fades when it leaves.</p>
    </GlassCard>
  )
}

export function ProjectCardCard() {
  return (
    <ProjectCard
      render={<Link href="/docs/components/card#project-card" />}
      data-cursor-label="View project"
      title="Night shift"
      description="A dashboard for people who work late."
      tags={["Product design", "React"]}
      image={<StripedArt />}
      headingLevel={4}
      className="w-full"
    />
  )
}

export function AccordionCard() {
  return (
    <Accordion defaultValue={["yours"]} className="max-w-80">
      <AccordionItem value="yours" title="Is the code mine?" headingLevel={4}>Yes. It&apos;s copied into your project, and it&apos;s MIT.</AccordionItem>
      <AccordionItem value="theme" title="Will it match my app?" headingLevel={4}>It reads your theme, light and dark.</AccordionItem>
    </Accordion>
  )
}

export function BadgeCard() {
  return (
    <div className="flex flex-wrap justify-center gap-2">
      <Badge dot="live">Live</Badge>
      <Badge variant="primary">New</Badge>
      <Badge variant="glass">Draft</Badge>
      <Badge variant="destructive">Failed</Badge>
    </div>
  )
}

export function KbdCard() {
  return (
    <div className="flex flex-wrap justify-center gap-6">
      <Kbd keys="mod+k" />
      <Kbd keys="shift+a" />
      <Kbd keys="escape" />
    </div>
  )
}
