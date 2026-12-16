import type { Metadata } from "next"
import { HeroPicker } from "./hero-picker"

// The backgrounds at full size, under the home page's own words. The docs link here.
export const metadata: Metadata = { title: "Backgrounds", robots: { index: false } }

export default function Heroes() {
  return <HeroPicker />
}
