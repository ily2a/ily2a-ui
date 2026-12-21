import type { Metadata } from "next"
import { HoverCardDemo } from "@/components/demos/hover-card-demo"
import { ItemPage } from "@/components/docs/component-page"

const DESCRIPTION = "A glass preview of where a link goes. It opens when you rest on the link or focus it, and the link still works."

export const metadata: Metadata = { title: "Hover card", description: DESCRIPTION }

export default function HoverCardPage() {
  return (
    <ItemPage
      name="hover-card"
      title="Hover card"
      description={DESCRIPTION}
      tags={["UI SDK", "shadcn registry"]}
      popup
      lead="For a preview of the page a link goes to. For a hint on a button, use the Tooltip. For something you open with a press, use the Popover."
      preview={<HoverCardDemo />}
      previewCode={`<p>
  Install it from{" "}
  <HoverCard>
    <HoverCardTrigger href="https://ui.ily2a.net">the registry</HoverCardTrigger>
    <HoverCardContent>
      <span>ui.ily2a.net</span>
      <span>The components copy into your project.</span>
    </HoverCardContent>
  </HoverCard>
  .
</p>`}
      install="It lands in components/ily2a/hover-card.tsx and installs UI SDK for you. The trigger is a link, so give it an href."
      usage={`import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ily2a/hover-card"

export function Byline() {
  return (
    <p>
      Written by{" "}
      <HoverCard>
        <HoverCardTrigger href="/people/ines" className="font-bold text-foreground">Inès</HoverCardTrigger>
        <HoverCardContent>
          <span className="font-bold">Inès Moreau</span>
          <span className="text-sm text-muted-foreground">Product designer. Leads the checkout redesign.</span>
        </HoverCardContent>
      </HoverCard>
      .
    </p>
  )
}`}
      usageLabel="components/byline.tsx"
      propsLead="delay and closeDelay go on HoverCard, the rest on HoverCardContent. Every part takes the props of the UI SDK Hover Card part it's built on."
      props={[
        { name: "open", type: "boolean", default: "–", description: "Controls it, with onOpenChange. Leave both out and it looks after itself." },
        { name: "delay", type: "number", default: "40", description: "Milliseconds the pointer rests, or focus stays, before it opens." },
        { name: "closeDelay", type: "number", default: "120", description: "Milliseconds before it closes once the pointer leaves the link and the card." },
        { name: "side", type: '"top" | "right" | "bottom" | "left"', default: '"bottom"', description: "Where it opens. It flips when there's no room." },
        { name: "align", type: '"start" | "center" | "end"', default: '"start"', description: "How it lines up with the link." },
        { name: "sideOffset", type: "number", default: "8", description: "The gap between the link and the card, in pixels." },
        { name: "className", type: "string", default: "–", description: "On the card, for a width like w-72." },
      ]}
      a11y={
        <>
          <li>The trigger stays a link. Enter follows it. Escape closes the card and leaves focus on the link.</li>
          <li>Tab opens it after the same short wait as the pointer, then Tab moves into the card. Tab past the end moves on and closes it.</li>
          <li>It closes when the page scrolls or the window changes size, so it never sits away from its link. Scrolling inside the card keeps it open.</li>
          <li>A tap follows the link. Anything in the card should also be on the page it goes to.</li>
          <li>It stays 16px clear of the screen. With reduced motion on, it fades instead of moving.</li>
        </>
      }
    />
  )
}
