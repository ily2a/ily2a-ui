"use client"

import { useState } from "react"
import { CardStack } from "@/registry/card-stack/card-stack"

const QUOTES = [
  { words: "I read the source in one sitting, and changed two lines.", who: "Noor, front end" },
  { words: "The focus ring was there before I thought of it.", who: "Mateo, accessibility" },
  { words: "It took my theme and never asked about it.", who: "Ines, design systems" },
  { words: "One command, one file, and it was mine.", who: "Tomas, full stack" },
  { words: "My keyboard goes everywhere my mouse does.", who: "Aiko, quality" },
]

function Quote({ words, who }: { words: string; who: string }) {
  return (
    <figure className="flex min-h-44 flex-col justify-between gap-6 rounded-xl border border-(--glass-border) bg-card p-5 text-card-foreground">
      <blockquote className="text-18 leading-140 font-medium">{words}</blockquote>
      <figcaption className="text-14 leading-140 text-muted-foreground">{who}</figcaption>
    </figure>
  )
}

export function CardStackDemo() {
  return (
    <CardStack aria-label="What people say">
      {QUOTES.map((quote) => <Quote key={quote.who} {...quote} />)}
    </CardStack>
  )
}

const TOWNS = ["Lisbon", "Kyoto", "Marrakesh", "Bergen"]

export function CardSortDemo() {
  const [kept, setKept] = useState<string[]>([])
  return (
    <CardStack
      aria-label="Places to go"
      loop={false}
      leftLabel="Skip"
      rightLabel="Keep"
      showLabels
      onSwipe={(index, side) => side === "right" && setKept((all) => [...all, TOWNS[index]!])}
      empty={<p className="text-16 leading-140 text-muted-foreground">{kept.length > 0 ? `You kept ${kept.join(", ")}.` : "You skipped them all."}</p>}
    >
      {TOWNS.map((town) => (
        <div key={town} className="grid min-h-36 place-items-center rounded-xl border border-(--glass-border) bg-card text-24 leading-120 font-bold text-card-foreground">{town}</div>
      ))}
    </CardStack>
  )
}
