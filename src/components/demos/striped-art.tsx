import { cn } from "@/lib/utils"

const STRIPES = [
  "from-hero-bg-1 to-hero-bg-2",
  "from-hero-bg-2 to-hero-bg-3",
  "from-hero-bg-1 to-hero-bg-3",
  "from-hero-bg-2 to-hero-bg-4",
  "from-hero-bg-1 to-hero-bg-4",
  "from-hero-bg-3 to-hero-bg-4",
]

/** Stands in for a project's picture: bands like the hero's. */
export function StripedArt() {
  return (
    <div aria-hidden="true" data-picture="" className="flex size-full">
      {STRIPES.map((stripe) => (
        <div key={stripe} className={cn("flex-1 bg-linear-to-b", stripe)} />
      ))}
    </div>
  )
}
