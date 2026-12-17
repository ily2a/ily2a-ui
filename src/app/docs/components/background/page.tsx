import type { Metadata } from "next"
import Link from "next/link"
import type { ReactNode } from "react"
import { MiniHero } from "@/components/demos/background-demo"
import { AgentPrompt } from "@/components/docs/agent-prompt"
import { CodeBlock } from "@/components/docs/code-block"
import { A11yList, REGISTRY_CONFIG, Tags } from "@/components/docs/component-page"
import { Code, DocPage, Lead, Section, Subsection } from "@/components/docs/doc-page"
import { Preview } from "@/components/docs/preview"
import { PropsTable } from "@/components/docs/props-table"
import { BeamsBackground } from "@/registry/beams-background/beams-background"
import { BlackHoleBackground } from "@/registry/black-hole-background/black-hole-background"
import { CityBackground } from "@/registry/city-background/city-background"
import { DoorBackground } from "@/registry/door-background/door-background"
import { EventHorizonBackground } from "@/registry/event-horizon-background/event-horizon-background"
import { FoldBackground } from "@/registry/fold-background/fold-background"
import { GalleryBackground } from "@/registry/gallery-background/gallery-background"
import { SignalBackground } from "@/registry/signal-background/signal-background"
import type { TocItem } from "@/registry/table-of-contents/table-of-contents"
import { TextLink } from "@/registry/text-link/text-link"
import { WallBackground } from "@/registry/wall-background/wall-background"

const DESCRIPTION = "Nine moving worlds to put behind a hero. They make room for your words, most answer the pointer, and they take your theme's colours."

export const metadata: Metadata = { title: "Background", description: DESCRIPTION }

interface Background {
  name: string
  title: string
  component: string
  lead: string
  scene: ReactNode
}

const BACKGROUNDS: Background[] = [
  { name: "door", title: "Door", component: "DoorBackground", lead: "A glass door on a night horizon. Light runs out of it, splits, and flows over glittering ground.", scene: <DoorBackground /> },
  { name: "fold", title: "Fold", component: "FoldBackground", lead: "A river of data crosses the sky in perfect lines, folds straight down and turns to liquid. The lines part round the pointer.", scene: <FoldBackground /> },
  { name: "hole", title: "Black hole", component: "BlackHoleBackground", lead: "Light bends round it for real, a ray per pixel. Its disc is made of little interface cards being dragged in.", scene: <BlackHoleBackground /> },
  { name: "signal", title: "Signal", component: "SignalBackground", lead: "A head made of night sky whose signal keeps breaking into waves. Move near it and it steadies.", scene: <SignalBackground /> },
  { name: "gallery", title: "Gallery", component: "GalleryBackground", lead: "Tall glass panes on a wet floor, each open on another sky, gliding past on both sides of your words.", scene: <GalleryBackground /> },
  { name: "wall", title: "Wall", component: "WallBackground", lead: "A wall of old screens, each playing its own sky. They rest behind your words and wake round the pointer.", scene: <WallBackground /> },
  { name: "event-horizon", title: "Event horizon", component: "EventHorizonBackground", lead: "The edge of a black hole, a thin ring of light. The sky bends round it and light orbits it on its own, whatever the pointer does.", scene: <EventHorizonBackground /> },
  { name: "beams", title: "Beams", component: "BeamsBackground", lead: "Wide beams of light run over a dark plane into a black hole, and curl over its edge. The plane tips with the pointer.", scene: <BeamsBackground /> },
  { name: "city", title: "City", component: "CityBackground", lead: "A night city hanging upside down over your words, out to a low horizon. Windows light up round the pointer.", scene: <CityBackground /> },
]

const item = ({ name }: Background) => `${name === "hole" ? "black-hole" : name}-background`

const SECTIONS: TocItem[] = [
  { id: "installation", title: "Installation" },
  { id: "usage", title: "Usage" },
  ...BACKGROUNDS.map((background) => ({ id: item(background), title: background.title })),
  { id: "colours", title: "Colours" },
  { id: "api", title: "API reference" },
  { id: "accessibility", title: "Accessibility" },
]

const USAGE = `import { FoldBackground } from "@/components/ily2a/fold-background"

export function Hero() {
  return (
    <section className="relative isolate flex min-h-svh items-center overflow-hidden">
      <FoldBackground />
      <div data-hero-text="" className="max-w-xl px-8">
        <h1>Your words</h1>
      </div>
    </section>
  )
}`

/** The hero example, with another background in it. */
const usageOf = (background: Background) => USAGE.replaceAll("FoldBackground", background.component).replace("fold-background", item(background))

const COLOURS = `.dark {
  --scene-1: var(--background);  /* the dark it starts and ends in */
  --scene-2: …;                  /* night */
  --scene-3: …;                  /* dusk */
  --scene-4: …;                  /* the vivid one */
  --scene-5: …;                  /* your brand, light */
  --scene-6: …;                  /* a cooler note */
  --scene-7: …;                  /* the brightest light */
}`

export default function BackgroundPage() {
  return (
    <DocPage group="Components" title="Background" description={DESCRIPTION} sections={SECTIONS} intro={<Tags tags={["WebGL 2", "shadcn registry"]} />}>
      <Section id="installation" title="Installation">
        <Lead>Add the @ily2a registry to your components.json once, if you haven&apos;t yet. Each background then installs on its own, with the Scene it runs on. No package comes with them.</Lead>
        <CodeBlock code={REGISTRY_CONFIG} lang="json" label="components.json" />
      </Section>

      <Section id="usage" title="Usage">
        <Lead>
          Put it first in a section that is <Code>relative isolate</Code>; it fills it, behind everything else. Mark
          your words with <Code>data-hero-text</Code> and the scene stands beside them, or under them on a phone.
        </Lead>
        <CodeBlock code={USAGE} lang="tsx" label="hero.tsx" />
        <Lead>One per page is plenty: each one keeps the graphics card busy while it&apos;s on screen.</Lead>
      </Section>

      {BACKGROUNDS.map((background) => (
        <Section key={background.name} id={item(background)} title={background.title}>
          <Lead>{background.lead}</Lead>
          <Preview
            label={`${background.title} preview`}
            className="overflow-hidden p-0"
            code={<CodeBlock code={usageOf(background)} lang="tsx" label="hero.tsx" />}
            agents={<AgentPrompt name={item(background)} usage={usageOf(background)} />}
          >
            <MiniHero title={background.title}>{background.scene}</MiniHero>
          </Preview>
          <CodeBlock code={`npx shadcn add @ily2a/${item(background)}`} lang="bash" label="Terminal" />
          <TextLink variant="nav" render={<Link href={`/heroes#${background.name}`} />} className="-ml-1.5 w-fit">See it full screen</TextLink>
        </Section>
      ))}

      <Section id="colours" title="Colours">
        <Lead>
          Seven variables, made from your <Code>--primary</Code>. A grey theme gets a silver scene. Set any of
          them in your CSS to change it.
        </Lead>
        <CodeBlock code={COLOURS} lang="css" label="globals.css" />
        <Lead>
          The scenes are always at night. In a light app, add <Code>dark</Code> to the section&apos;s classes so your
          words are light on it.
        </Lead>
      </Section>

      <Section id="api" title="API reference">
        <Lead>The same for all nine. They also take every &lt;div&gt; prop.</Lead>
        <PropsTable
          rows={[
            { name: "paused", type: "boolean", default: "false", description: "Holds the scene still, for a pause button of your own." },
            { name: "className", type: "string", default: "–", description: "On the layer that fills the section, like opacity-50." },
          ]}
        />
        <Subsection title="Make your own" lead="Scene is what the nine run on. Give it a fragment shader and it handles the canvas, the colours, the pointer and the resting. Each background's file is an example." />
      </Section>

      <Section id="accessibility" title="Accessibility">
        <A11yList>
          <li>Hidden from screen readers, and clicks go through it.</li>
          <li>With reduced motion on, it&apos;s one still picture.</li>
          <li>It moves for as long as it&apos;s on screen. WCAG asks for a way to stop that: use paused.</li>
          <li>It dims behind your words. Check their contrast in your own colours.</li>
          <li>Without WebGL 2 the section keeps its plain dark colour.</li>
        </A11yList>
      </Section>
    </DocPage>
  )
}
