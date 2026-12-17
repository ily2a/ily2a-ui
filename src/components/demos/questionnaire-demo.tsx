"use client"

import { useState } from "react"
import { Button } from "@/registry/button/button"
import { Questionnaire, type Question } from "@/registry/questionnaire/questionnaire"

const QUESTIONS: Question[] = [
  {
    name: "where",
    title: "Where should we go?",
    options: [
      { value: "sea", label: "The sea", description: "Two hours by train" },
      { value: "hills", label: "The hills", description: "An hour by car" },
    ],
    other: "Somewhere else",
  },
  {
    name: "bring",
    title: "What should we bring?",
    description: "Pick as many as you like.",
    multiple: true,
    optional: true,
    options: [
      { value: "lunch", label: "Lunch" },
      { value: "camera", label: "A camera" },
      { value: "dog", label: "The dog" },
    ],
  },
  {
    name: "when",
    title: "When do we leave?",
    options: [
      { value: "early", label: "Early" },
      { value: "late", label: "Not early" },
    ],
  },
]

export function QuestionnaireDemo() {
  const [round, setRound] = useState(0)
  const [done, setDone] = useState(false)
  return (
    <div className="flex w-full max-w-100 flex-col items-center gap-4">
      <Questionnaire key={round} aria-label="Plan a day out" questions={QUESTIONS} onDone={() => setDone(true)} />
      {done && (
        <Button
          size="sm"
          variant="glass"
          onClick={() => {
            setDone(false)
            setRound((last) => last + 1)
          }}
        >
          Start again
        </Button>
      )}
    </div>
  )
}

/** Opened again later: the answers are already there. */
export function AnsweredDemo() {
  return (
    <Questionnaire
      aria-label="A day out, answered"
      questions={QUESTIONS}
      answers={{ where: ["sea"], bring: [], when: ["late"] }}
      onDone={() => {}}
      className="max-w-100"
    />
  )
}
