"use client"

import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/registry/hover-card/hover-card"

export function HoverCardDemo() {
  return (
    <p className="max-w-sm text-center text-base leading-normal text-pretty text-muted-foreground">
      Install it from{" "}
      <HoverCard>
        <HoverCardTrigger href="https://ui.ily2a.net" className="font-bold text-foreground">
          the registry
        </HoverCardTrigger>
        <HoverCardContent>
          <span className="text-base leading-[1.2] font-bold">ui.ily2a.net</span>
          <span className="text-sm leading-normal text-pretty text-muted-foreground">
            The components copy into your project.
          </span>
        </HoverCardContent>
      </HoverCard>
      .
    </p>
  )
}
