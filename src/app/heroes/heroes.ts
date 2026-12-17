import { BlackHoleBackground } from "@/registry/black-hole-background/black-hole-background"
import { DoorBackground } from "@/registry/door-background/door-background"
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
] as const
export type Hero = (typeof HEROES)[number]
