import type { Metadata } from "next"
import { BackgroundsDemo } from "./backgrounds-demo"

export const metadata: Metadata = { title: "Backgrounds demo" }

export default function BackgroundsEmbed() {
  return <BackgroundsDemo />
}
