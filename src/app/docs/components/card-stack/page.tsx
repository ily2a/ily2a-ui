import type { Metadata } from "next"
import { CardSortDemo, CardStackDemo } from "@/components/demos/card-stack-demo"
import { CodeBlock } from "@/components/docs/code-block"
import { ItemPage } from "@/components/docs/component-page"
import { Code, Subsection } from "@/components/docs/doc-page"
import { Preview } from "@/components/docs/preview"

const DESCRIPTION = "Cards in a pile. Swipe the top one away and the next comes up."

export const metadata: Metadata = { title: "Card stack", description: DESCRIPTION }

export default function CardStackPage() {
  return (
    <ItemPage
      name="card-stack"
      title="Card stack"
      description={DESCRIPTION}
      lead="For quotes, tips, or things to sort in two. Drag the top card to a side, or press a button. A card you let go of early comes back. To show several side by side, take the Carousel."
      preview={<CardStackDemo />}
      previewCode={`<CardStack aria-label="What people say">
  {quotes.map((quote) => (
    <Quote key={quote.who} {...quote} />
  ))}
</CardStack>`}
      install="It lands in components/ily2a/card-stack.tsx, with the Button, and installs UI SDK and Motion for you."
      usage={`import { CardStack } from "@/components/ily2a/card-stack"

const tips = ["Hold Shift for bigger steps.", "Escape puts it back.", "Home goes to the start."]

export function Tips() {
  return (
    <CardStack aria-label="Tips">
      {tips.map((tip) => (
        <p key={tip} className="min-h-40 rounded-xl border bg-card p-5">
          {tip}
        </p>
      ))}
    </CardStack>
  )
}`}
      usageLabel="components/tips.tsx"
      propsLead="Give the cards a background, or the ones under them show through. Each grows to the height of the tallest around it."
      props={[
        { name: "children", type: "ReactNode", default: "–", description: "The cards. Each child is one." },
        { name: "aria-label", type: "string", default: "–", description: "Names the pile." },
        { name: "loop", type: "boolean", default: "true", description: "A card you swipe goes back under the pile. Off, it's gone." },
        { name: "onSwipe", type: '(index: number, side: "left" | "right") => void', default: "–", description: "Runs when a card leaves, with its place among the children, from 0." },
        { name: "empty", type: "ReactNode", default: "–", description: "What takes the pile's place when there are none left." },
        { name: "leftLabel, rightLabel", type: "string", default: '"Swipe left", "Swipe right"', description: "What each side means." },
        { name: "showLabels", type: "boolean", default: "false", description: "Writes both on the buttons, instead of an arrow alone." },
        { name: "placeLabel", type: "(place, count) => string", default: '"1 of 5"', description: "Says which card it is." },
        { name: "className", type: "string", default: "–", description: "For its width: 320px at most without it." },
      ]}
      a11y={
        <>
          <li>Everything a swipe does, the two buttons do. From either one, the left and right arrow keys work too.</li>
          <li>Screen readers hear the next card and its place, like 2 of 5, as it comes up. The cards under it are hidden from them, and from the keyboard.</li>
          <li>On a touch screen, a swipe up or down scrolls the page, and leaves the pile alone.</li>
          <li>Left is on the left in every language.</li>
          <li>With reduced motion on, a card fades where it is, and doesn&apos;t turn.</li>
        </>
      }
    >
      <Subsection
        title="Keep or skip"
        lead={<>With <Code>loop</Code> off, a card you swipe is gone. Name the two sides, and show the names, so people know what each one does.</>}
      >
        <Preview
          label="Keep or skip example"
          code={
            <CodeBlock
              code={`"use client"

import { useState } from "react"
import { CardStack } from "@/components/ily2a/card-stack"

const towns = ["Lisbon", "Kyoto", "Marrakesh", "Bergen"]

export function Towns() {
  const [kept, setKept] = useState<string[]>([])

  return (
    <CardStack
      aria-label="Places to go"
      loop={false}
      leftLabel="Skip"
      rightLabel="Keep"
      showLabels
      onSwipe={(index, side) => side === "right" && setKept([...kept, towns[index]])}
      empty={<p>You kept {kept.join(", ")}.</p>}
    >
      {towns.map((town) => (
        <div key={town} className="grid min-h-36 place-items-center rounded-xl border bg-card">
          {town}
        </div>
      ))}
    </CardStack>
  )
}`}
              lang="tsx"
              label="towns.tsx"
            />
          }
        >
          <CardSortDemo />
        </Preview>
      </Subsection>
    </ItemPage>
  )
}
