import type { Metadata } from "next"
import { BlueprintDemo } from "./blueprint-demo"

export const metadata: Metadata = { title: "Blueprint demo" }

export default function BlueprintEmbed() {
  return <BlueprintDemo />
}
