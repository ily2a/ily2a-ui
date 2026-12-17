import type { Metadata } from "next"
import type { CSSProperties } from "react"
import { ThemeDemo, type DemoTheme } from "./theme-demo"
import registry from "../../../../registry.json"
// Other apps' colours, so they're data here and not tokens of ours.
import themes from "./themes.json"

export const metadata: Metadata = { title: "Theme demo" }

// What `shadcn add` writes into an app's CSS with these components: the colours
// mixed from its --primary. The docs site sets its own, so they're put back here.
const shipped = Object.fromEntries(
  registry.items.flatMap((item) =>
    Object.entries((item.cssVars as { dark?: Record<string, string> } | undefined)?.dark ?? {}).map(([name, value]) => [`--${name}`, value])),
)

const THEMES: DemoTheme[] = [
  { name: "Amethyst", swatch: "var(--ring)", style: {} },
  ...themes.map(({ name, primary, "primary-foreground": onPrimary }) => ({
    name,
    swatch: primary,
    style: { ...shipped, "--primary": primary, "--primary-foreground": onPrimary, "--ring": primary } as CSSProperties,
  })),
]

export default function ThemeEmbed() {
  return <ThemeDemo themes={THEMES} />
}
