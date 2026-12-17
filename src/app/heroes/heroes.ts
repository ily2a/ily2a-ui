import { BeamsBackground } from "@/registry/beams-background/beams-background"
import { BlackHoleBackground } from "@/registry/black-hole-background/black-hole-background"
import { CityBackground } from "@/registry/city-background/city-background"
import { DoorBackground } from "@/registry/door-background/door-background"
import { EventHorizonBackground } from "@/registry/event-horizon-background/event-horizon-background"
import { FoldBackground } from "@/registry/fold-background/fold-background"
import { GalleryBackground } from "@/registry/gallery-background/gallery-background"
import { SignalBackground } from "@/registry/signal-background/signal-background"
import { WallBackground } from "@/registry/wall-background/wall-background"

export const HEROES = [
  { name: "door", label: "Door", Background: DoorBackground },
  { name: "fold", label: "Fold", Background: FoldBackground },
  { name: "hole", label: "Black hole", Background: BlackHoleBackground },
  { name: "signal", label: "Signal", Background: SignalBackground },
  { name: "gallery", label: "Gallery", Background: GalleryBackground },
  { name: "wall", label: "Wall", Background: WallBackground },
  { name: "event-horizon", label: "Event horizon", Background: EventHorizonBackground },
  { name: "beams", label: "Beams", Background: BeamsBackground },
  { name: "city", label: "City", Background: CityBackground },
] as const
export type Hero = (typeof HEROES)[number]
