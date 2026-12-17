"use client"

import { useState } from "react"
import { HEROES, type Hero } from "@/app/heroes/heroes"

/** The nine scenes behind a small hero. Buttons, not /heroes' links: a frame's addresses would fill the Back button. */
export function BackgroundsDemo() {
  const [shown, setShown] = useState<Hero>(HEROES[0])
  return (
    <section className="relative isolate flex flex-1 items-start overflow-hidden px-6 pt-12 pb-24 tab:items-center tab:px-14 tab:pt-0">
      <shown.Background key={shown.name} />
      <div data-hero-text="" className="flex max-w-64 flex-col gap-2">
        <h1 className="heading-section text-foreground">{shown.label}</h1>
        <p className="text-md text-muted-foreground">Your words go here, and the scene makes room for them.</p>
      </div>
      <div role="group" aria-label="Backgrounds" className="absolute inset-x-0 bottom-4 flex justify-center px-3">
        <div className="grid grid-cols-3 gap-1 rounded-control border border-glass-border bg-surface-blur p-1 backdrop-blur-bar tab:flex">
          {HEROES.map((hero) => (
            <button
              key={hero.name}
              type="button"
              aria-pressed={hero === shown}
              onClick={() => setShown(hero)}
              className="rounded-sm px-2.5 py-1.5 text-14 whitespace-nowrap text-muted-foreground hover:text-foreground aria-pressed:bg-primary aria-pressed:text-primary-foreground max-tab:py-2.5"
            >
              {hero.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
