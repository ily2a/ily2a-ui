import type { Answers, Question } from "@/registry/questionnaire/questionnaire"
import type { TraceStatus } from "@/registry/trace/trace"
import { AFTER, BEFORE } from "./diff-sample"

// What the chat demo says. It's all written here: no model, no network.

export interface Step {
  title: string
  description?: string
  status: TraceStatus
}

export interface Script {
  question: string
  steps?: { title: string; found: string }[]
  /** The trace's line once it's done. */
  looked?: string
  answer: string
  /** Breaks the first time, after this many words. */
  breaksAt?: number
  /** Asked once the answer is written, and what it says to what you picked. */
  questions?: Question[]
  reply?: (answers: Answers) => string
  /** A change it asks to make once the answer is written, and what it says after your yes or no. */
  change?: { title: string; file: string; before: string; after: string; allowed: string; denied: string }
}

const PICKS: Record<string, { names: string[]; why: string }> = {
  form: { names: ["input", "select", "checkbox", "button"], why: "That covers most forms: the fields share one floating label, and the button shows when it's sending." },
  chat: { names: ["conversation", "message", "prompt-input", "questionnaire"], why: "That's this chat. Attachment comes with the prompt input, and Trace is there if your assistant uses tools." },
  landing: { names: ["button", "glass-card", "door-background"], why: "A background that moves, a card that glows under the mouse, and a button worth pressing." },
}

function choose({ making = [], how = [] }: Answers) {
  const pick = PICKS[making[0] ?? ""]
  if (!pick) return `I'm a script, so I don't know about "${making[0]}". Every component is on the docs page, with a demo you can try.`
  const items = pick.names.map((name) => `@ily2a/${name}`)
  return how[0] === "agent"
    ? `${pick.why}\n\nTell your agent: Set up ily2a/ui from ui.ily2a.net/llms.txt, then add ${items.join(", ")}.`
    : `${pick.why}\n\nAdd them with: npx shadcn add ${items.join(" ")}`
}

export const GREETING = "Ask me about the library. I only know the questions below: I'm a script, not a model."

export const SCRIPTS: Script[] = [
  {
    question: "What should I use for a login code?",
    steps: [
      { title: "Read the component list", found: "Two of them take a code or a password" },
      { title: "Compared OTP input and Password page", found: "One is a field, the other a whole page" },
      { title: "Checked what OTP input installs", found: "UI SDK and Motion" },
    ],
    looked: "Looked in 3 places",
    answer:
      "The OTP input. It has a box for each digit, takes a pasted code in one go, shakes when the code is wrong and draws a tick when it's right.\n\nAdd it with: npx shadcn add @ily2a/otp-input\n\nThe Password page is for something else: it locks a whole page behind one password.",
  },
  {
    question: "Which components do I need?",
    answer: "Two quick questions, and I'll name them.",
    questions: [
      {
        name: "making",
        title: "What are you making?",
        options: [
          { value: "form", label: "A form" },
          { value: "chat", label: "A chat" },
          { value: "landing", label: "A landing page" },
        ],
        other: "Something else",
      },
      {
        name: "how",
        title: "How do you add components?",
        options: [
          { value: "cli", label: "In the terminal" },
          { value: "agent", label: "I ask a coding agent" },
        ],
      },
    ],
    reply: choose,
  },
  {
    question: "Can you fix my save button?",
    answer: "It keeps its own busy state, but the ily2a Button does that by itself. Here's the change. It's a sample, so nothing gets written.",
    change: {
      title: "Change this file?",
      file: "components/save-button.tsx",
      before: BEFORE,
      after: AFTER,
      allowed: "Done, or it would be if I weren't a script. The button now waits for your promise and shows its own spinner.",
      denied: "Left it as it was. A no costs nothing here.",
    },
  },
  {
    question: "Will it match my theme?",
    answer:
      "Yes. Every colour is one of your shadcn variables, so a component takes your --primary, your --border and your --radius from the first install, in light and dark.\n\nThis chat does it too. The light you're following is your --primary.",
  },
  {
    question: "Can you fail on purpose?",
    answer:
      "I can, and I just did. The words that had arrived stayed where they were, the message said what happened, and one press asked again.\n\nThat's all an error should do: keep what you have, and offer a way on.",
    breaksAt: 12,
  },
]

export const NO_IDEA = "I'm a script, so I only know the questions below. In your app, your model answers here."

export const pause = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    if (signal.aborted) return reject(new Error("Stopped"))
    const timer = setTimeout(resolve, ms)
    signal.addEventListener("abort", () => {
      clearTimeout(timer)
      reject(new Error("Stopped"))
    }, { once: true })
  })

/** As long as a step takes. */
export const work = (signal: AbortSignal) => pause(900 + Math.random() * 700, signal)

/** Hands the text over in uneven bursts, the way a model does. */
export async function* stream(text: string, signal: AbortSignal) {
  const words = text.match(/\S+\s*/g) ?? []
  for (let at = 0; at < words.length; ) {
    const burst = 1 + Math.floor(Math.random() * 6)
    await pause(60 + Math.random() * 260, signal)
    at = Math.min(words.length, at + burst)
    yield { text: words.slice(0, at).join(""), words: at }
  }
}
