import { Waterfall, type WaterfallData } from "@/registry/waterfall/waterfall"

// An assistant answering a question: it read the three pages at once, and the slowest held up the answer.
export const ANSWER_RUN: WaterfallData = [
  {
    value: "answer",
    label: "Answer",
    start: 0,
    duration: 4200,
    children: [
      { value: "search", label: "Search the docs", start: 0, duration: 1100 },
      {
        value: "read",
        label: "Read 3 pages",
        start: 1100,
        duration: 1500,
        children: [
          { value: "page-1", label: "installation.md", start: 1100, duration: 500 },
          { value: "page-2", label: "theming.md", start: 1100, duration: 700 },
          { value: "page-3", label: "agents.md", start: 1100, duration: 1500 },
        ],
      },
      { value: "write", label: "Write the answer", start: 2600, duration: 1600 },
    ],
  },
]

export function WaterfallDemo({ className }: { className?: string }) {
  return <Waterfall aria-label="Answer run" items={ANSWER_RUN} defaultExpanded={["answer", "read"]} className={className} />
}
