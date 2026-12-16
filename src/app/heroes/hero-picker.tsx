"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { BlackHoleBackground } from "@/registry/black-hole-background/black-hole-background"
import { Button } from "@/registry/button/button"
import { DoorBackground } from "@/registry/door-background/door-background"
import { FoldBackground } from "@/registry/fold-background/fold-background"
import { GalleryBackground } from "@/registry/gallery-background/gallery-background"
import { SignalBackground } from "@/registry/signal-background/signal-background"
import { WallBackground } from "@/registry/wall-background/wall-background"

const HEROES = [
  { name: "door", label: "Door", Background: DoorBackground },
  { name: "fold", label: "Fold", Background: FoldBackground },
  { name: "hole", label: "Black hole", Background: BlackHoleBackground },
  { name: "signal", label: "Signal", Background: SignalBackground },
  { name: "gallery", label: "Gallery", Background: GalleryBackground },
  { name: "wall", label: "Wall", Background: WallBackground },
] as const
type Hero = (typeof HEROES)[number]

export function HeroPicker() {
  const [shown, setShown] = useState<Hero | null>(null)

  // The choice lives in the address (#gallery), so one can be opened directly.
  useEffect(() => {
    const read = () => {
      setShown(HEROES.find((hero) => `#${hero.name}` === window.location.hash) ?? HEROES[0])
    }
    const onKey = (e: KeyboardEvent) => {
      const hero = HEROES[Number(e.key) - 1]
      if (hero) window.location.hash = hero.name
    }
    read()
    window.addEventListener("hashchange", read)
    window.addEventListener("keydown", onKey)
    return () => {
      window.removeEventListener("hashchange", read)
      window.removeEventListener("keydown", onKey)
    }
  }, [])

  return (
    <main id="content">
      <section className="relative isolate flex min-h-svh overflow-hidden">
        {shown && <shown.Background key={shown.name} />}
        <div className="relative mx-auto flex w-full max-w-360 flex-col items-start px-5 pt-20 pb-24 tab:items-center tab:justify-center-safe tab:py-16">
          <div data-hero-text="" className="flex max-w-170 flex-col">
            <h1 className="heading-page text-foreground">ily2a/ui</h1>
            <p className="text-hero-role mt-4 text-muted-foreground md:mt-3.5 lg:mt-2.75">Components from ily2a.net</p>
            <p className="text-hero-lead mt-5.5 text-foreground md:mt-5.25 lg:mt-5">
              The buttons, links and fields the portfolio is built from, with their motion. One command copies the
              source into your shadcn app, and it takes your theme.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button render={<Link href="/docs/components/background" />}>Get this one</Button>
              <Button variant="glass" render={<Link href="/" />}>Back to home</Button>
            </div>
          </div>
        </div>
        <nav aria-label="Backgrounds" className="absolute inset-x-0 bottom-4 flex justify-center px-3">
          <ul className="flex flex-wrap justify-center gap-1 rounded-control border border-glass-border bg-surface-blur p-1 backdrop-blur-bar">
            {HEROES.map((hero) => (
              <li key={hero.name}>
                <a
                  href={`#${hero.name}`}
                  aria-current={hero === shown ? "true" : undefined}
                  className="block rounded-sm px-2.5 py-1.5 text-14 whitespace-nowrap text-muted-foreground outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring aria-[current=true]:bg-primary aria-[current=true]:text-primary-foreground"
                >
                  {hero.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </section>
    </main>
  )
}
