import type { Metadata } from "next"
import { CarouselDemo, PlayingCarouselDemo } from "@/components/demos/carousel-demo"
import { CodeBlock } from "@/components/docs/code-block"
import { ItemPage } from "@/components/docs/component-page"
import { Subsection } from "@/components/docs/doc-page"
import { Preview } from "@/components/docs/preview"

const DESCRIPTION = "Slides you swipe, drag or step through, with a marker that follows your finger."

export const metadata: Metadata = { title: "Carousel", description: DESCRIPTION }

export default function CarouselPage() {
  return (
    <ItemPage
      name="carousel"
      title="Carousel"
      description={DESCRIPTION}
      tags={["UI SDK", "shadcn registry"]}
      lead="For pictures or stories people browse. Many never get past the first slide, so don't hide something they need in the last one."
      preview={<CarouselDemo />}
      previewCode={`<Carousel aria-label="Places">
  <img src="/dunes.jpg" alt="Dunes at sunrise" />
  <img src="/harbour.jpg" alt="A harbour at night" />
  <img src="/glacier.jpg" alt="A glacier from above" />
</Carousel>`}
      install="It lands in components/ily2a/carousel.tsx and installs UI SDK for you. Each child is a slide."
      usage={`import { Carousel } from "@/components/ily2a/carousel"

const quotes = ["It just works.", "We shipped in a week.", "My team loves it."]

export default function Page() {
  return (
    <Carousel aria-label="What people say" className="max-w-md">
      {quotes.map((quote) => (
        <blockquote key={quote} className="rounded-lg border p-6">{quote}</blockquote>
      ))}
    </Carousel>
  )
}`}
      usageLabel="app/page.tsx"
      propsLead="It also takes the props of the UI SDK Carousel it's built on."
      props={[
        { name: "children", type: "ReactNode", default: "–", description: "The slides, one for each child." },
        { name: "aria-label", type: "string", default: "–", description: "Names it. Say what the slides are of." },
        { name: "perView", type: "1 | 2 | 3 | 4", default: "1", description: "How many show at once. A narrow carousel shows fewer." },
        { name: "loop", type: "boolean", default: "false", description: "Goes round: after the last slide comes the first." },
        { name: "defaultPlaying", type: "boolean", default: "–", description: "Turns the slides on its own, with a pause button. playing and onPlayingChange control it." },
        { name: "interval", type: "number", default: "5000", description: "How long each slide stays while it plays, in ms." },
        { name: "page", type: "number", default: "–", description: "The current slide, from 1, with onPageChange. defaultPage only sets where it starts." },
        { name: "align", type: '"start" | "center" | "end"', default: '"start"', description: "Where a slide comes to rest." },
        { name: "pageLabel", type: "(page, pageCount) => string", default: '"2 of 5"', description: "Names each dot. With more than 8 slides it's written out in their place." },
        { name: "previousLabel, nextLabel", type: "string", default: '"Previous slide", "Next slide"', description: "The arrows' names." },
        { name: "playLabel, pauseLabel", type: "string", default: '"Play", "Pause"', description: "The play button's names." },
        { name: "dotsLabel", type: "string", default: '"Choose a slide"', description: "Names the row of dots." },
      ]}
      a11y={
        <>
          <li>It&apos;s a region described as a carousel, and each slide says which it is, like 2 of 5.</li>
          <li>Arrow keys, Home and End move through the slides and the dots. Slides out of view can&apos;t be reached by Tab.</li>
          <li>Playing pauses under a mouse and stops for good when the keyboard or a press takes over.</li>
          <li>With reduced motion on, slides change at once, and it only plays if you ask it to.</li>
        </>
      }
    >
      <Subsection title="On its own" lead="The marker fills with the time that's left, and waits while you point at the slides.">
        <Preview
          label="On its own example"
          code={
            <CodeBlock
              code={`<Carousel aria-label="Places" loop defaultPlaying>
  …
</Carousel>`}
              lang="tsx"
              label="places.tsx"
            />
          }
        >
          <PlayingCarouselDemo />
        </Preview>
      </Subsection>
      <Subsection title="Several at once" lead="It goes by its own width, not the screen's: one slide in a narrow column, three across a page.">
        <Preview
          label="Several at once example"
          code={
            <CodeBlock
              code={`<Carousel aria-label="Places" perView={3}>
  …
</Carousel>`}
              lang="tsx"
              label="places.tsx"
            />
          }
        >
          <CarouselDemo aria-label="Places, several at once" perView={3} className="max-w-none" />
        </Preview>
      </Subsection>
    </ItemPage>
  )
}
