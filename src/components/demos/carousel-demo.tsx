"use client"

import type { ComponentProps } from "react"
import { cn } from "@/lib/utils"
import { Carousel } from "@/registry/carousel/carousel"

const PLACES = [
  { name: "Dunes", fill: "to-hero-bg-3" },
  { name: "Harbour", fill: "to-hero-bg-2" },
  { name: "Glacier", fill: "to-hero-bg-4" },
  { name: "Forest", fill: "to-hero-bg-2" },
  { name: "Canyon", fill: "to-hero-bg-3" },
]

export function CarouselDemo({ className, ...props }: Omit<Partial<ComponentProps<typeof Carousel>>, "children">) {
  return (
    <Carousel aria-label="Places" className={cn("max-w-96", className)} {...props}>
      {PLACES.map((place) => (
        <div key={place.name} className={cn("flex aspect-video items-end rounded-lg bg-linear-to-t from-hero-bg-1 p-4", place.fill)}>
          <p className="text-base leading-[1.3] font-bold text-foreground">{place.name}</p>
        </div>
      ))}
    </Carousel>
  )
}

export function PlayingCarouselDemo() {
  return <CarouselDemo aria-label="Places, playing" loop defaultPlaying />
}
