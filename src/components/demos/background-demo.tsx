import type { ReactNode } from "react"
import { FoldBackground } from "@/registry/fold-background/fold-background"
import { cn } from "@/lib/utils"

/** A small hero with a background behind its words. */
export function MiniHero({ title, children, className }: { title: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn("relative isolate flex h-100 w-full items-start overflow-hidden rounded-card p-6 tab:items-center tab:p-10", className)}>
      {children}
      <div data-hero-text="" className="flex max-w-64 flex-col gap-2">
        <p className="heading-section text-foreground">{title}</p>
        <p className="text-md text-muted-foreground">Your words go here, and the scene makes room for them.</p>
      </div>
    </div>
  )
}

export function BackgroundDemo({ className }: { className?: string }) {
  return (
    // data-picture: its blueprint draws the scene as a picture.
    <MiniHero title="Fold" className={className}><FoldBackground data-picture="" /></MiniHero>
  )
}
