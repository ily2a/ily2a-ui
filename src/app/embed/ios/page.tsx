import type { Metadata } from "next"
import { Clip, type ClipProps } from "@/components/docs/clip"
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/registry/tabs/tabs"

export const metadata: Metadata = { title: "SwiftUI recordings" }

// From the components' own pages, and only shown in the phone frame.
const CLIPS: { title: string; clip: ClipProps }[] = [
  { title: "Tab bar", clip: { name: "tab-bar", label: "The thumb glides from Home to Search, Inbox, and You as each is tapped, and the page above changes with it. Then back to Home.", width: 1206, height: 1440 } },
  { title: "Card stack", clip: { name: "card-stack", label: "The top card is swiped left, then the next right, then the last left. Each time, the one under it comes up, and the first is on top again.", width: 1206, height: 820 } },
  { title: "Color picker", clip: { name: "color-picker", label: "The thumb is dragged across the area and swells into a drop of its colour. The hue is dragged next, with its number in the thumb. Then three presets are tapped, back to the first.", width: 1206, height: 1170 } },
  { title: "Toast", clip: { name: "toast", label: "Save, Archive, and Send each show a toast. They stack at the bottom of the screen, and leave one by one.", width: 1206, height: 848 } },
]

/** Four of the SwiftUI components, recorded in the iPhone simulator. */
export default function IosEmbed() {
  return (
    <Tabs defaultValue="tab-bar" className="flex-1 items-center justify-between px-4 pt-16 pb-10">
      <h1 className="sr-only">SwiftUI components, recorded</h1>
      {CLIPS.map(({ clip }) => (
        <TabsPanel key={clip.name} value={clip.name} className="my-auto">
          <Clip {...clip} />
        </TabsPanel>
      ))}
      <TabsList aria-label="Component">
        {CLIPS.map(({ title, clip }) => (
          <TabsTab key={clip.name} value={clip.name} className="px-2.5">
            {title}
          </TabsTab>
        ))}
      </TabsList>
    </Tabs>
  )
}
