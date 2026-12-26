"use client"

import { Checkbox, CheckboxGroup } from "@ui-sdk/react/checkbox"
import { Radio, RadioGroup } from "@ui-sdk/react/radio"
import { useEffect, useId, useRef, useState, type ComponentProps, type CSSProperties, type ReactNode } from "react"
import { Button } from "@/components/ily2a/button"
import { cn } from "@/lib/utils"

const EASE = "duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"
// Long enough to see the tick draw before the next question comes.
const NEXT_AFTER = 480
// Where the keyboard goes on in a question: the answer you had picked, or the first one.
const PICKED = ":is([role=radio], [role=checkbox])[aria-checked=true]"
const CONTROL = "[role=radio], [role=checkbox], input[type=text]"
// Hugeicons tick-02, a third bigger about its centre.
const TICK = "M2.667 14.667L7.333 19.333L21.333 4.667"
const STROKE = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round" } as const

const CHOICE = cn(
  "group/choice relative flex min-h-11 w-full items-center gap-3 rounded-lg border border-(--glass-border) px-3.5 py-2 text-start text-base leading-normal text-foreground outline-none",
  "transition-[background-color,border-color] data-[checked]:border-primary data-[checked]:bg-(--message)",
  "[@media(any-hover:hover)_and_(any-pointer:fine)]:not-data-[checked]:hover:border-(--border-hover)",
  EASE,
)

export interface Question {
  /** Its key in the answers. */
  name: string
  title: ReactNode
  /** A line under the title. */
  description?: ReactNode
  options?: { value: string; label: ReactNode; description?: ReactNode }[]
  /** Takes more than one answer. */
  multiple?: boolean
  /** Adds a field for an answer of their own. This is its name, like "Something else". */
  other?: string
  /** Can be skipped. */
  optional?: boolean
}

/** Each question's answers, under its name: the values picked, then what was typed. Empty if it was skipped. */
export type Answers = Record<string, string[]>

type Draft = { picked: string[]; typed: string; own: boolean }
const EMPTY: Draft = { picked: [], typed: "", own: false }

const answersOf = ({ picked, typed, own }: Draft) => (own && typed.trim() ? [...picked, typed.trim()] : picked)

/** A tick that draws itself when its choice is on, in a box when more than one can be. */
function Tick({ boxed = false }: { boxed?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid size-5 shrink-0 place-items-center text-primary",
        boxed && "rounded-md border border-(--field-border) bg-(--field) transition-colors group-data-[checked]/choice:border-primary group-data-[checked]/choice:bg-primary group-data-[checked]/choice:text-primary-foreground",
        EASE,
      )}
    >
      <svg {...STROKE} strokeWidth={boxed ? 3 : 2.25} className={boxed ? "size-3.5" : "size-4.5"}>
        <path
          d={TICK}
          pathLength={1}
          className={cn(
            "opacity-0 [stroke-dasharray:1] [stroke-dashoffset:1] group-data-[checked]/choice:opacity-100 group-data-[checked]/choice:transition-[stroke-dashoffset] group-data-[checked]/choice:[stroke-dashoffset:0]",
            EASE,
          )}
        />
      </svg>
    </span>
  )
}

/** Every question with its answer, once they're sent. */
function Recap({ questions, answers, skippedLabel, draws }: { questions: Question[]; answers: Answers; skippedLabel: string; draws: boolean }) {
  return (
    <dl className="flex flex-col gap-3">
      {questions.map(({ name, title, options = [] }, index) => {
        const values = answers[name] ?? []
        return (
          <div key={name} className="relative flex flex-col ps-8">
            <dt className="text-sm leading-normal text-muted-foreground">
              <span aria-hidden="true" style={{ "--row": index } as CSSProperties} className="absolute start-0 top-0 grid size-5 place-items-center text-primary">
                {values.length > 0 ? (
                  <svg {...STROKE} strokeWidth={1.8} className="size-4">
                    <path
                      d={TICK}
                      pathLength={1}
                      className={cn(
                        "[stroke-dasharray:1] [stroke-dashoffset:0]",
                        draws && "transition-[stroke-dashoffset] [transition-delay:min(calc(var(--row)*40ms),300ms)] starting:[stroke-dashoffset:1]",
                        EASE,
                      )}
                    />
                  </svg>
                ) : (
                  <span className="size-1.5 rounded-full bg-(--trace-line)" />
                )}
              </span>
              {title}
            </dt>
            {values.length > 0 ? (
              values.map((value) => (
                <dd key={value} className="wrap-anywhere">{options.find((option) => option.value === value)?.label ?? value}</dd>
              ))
            ) : (
              <dd className="text-muted-foreground">{skippedLabel}</dd>
            )}
          </div>
        )
      })}
    </dl>
  )
}

/** A dot for each question, and the chat's light on the one you're at. */
function Place({ names, at }: { names: string[]; at: number }) {
  return (
    <div aria-hidden="true" className="relative flex gap-2">
      {names.map((name, index) => (
        <span key={name} className="grid size-2 place-items-center">
          <span className={cn("size-1.5 rounded-full transition-colors", EASE, index < at ? "bg-primary" : "bg-(--trace-line)")} />
        </span>
      ))}
      <span
        style={{ "--at": at } as CSSProperties}
        className={cn(
          "absolute start-0 top-0 size-2 translate-x-[calc(var(--at)*--spacing(4))] rounded-full bg-primary shadow-[0_0_12px_2px_var(--brand-glow-strong)] transition-[translate] rtl:translate-x-[calc(var(--at)*--spacing(-4))]",
          EASE,
        )}
      />
    </div>
  )
}

export type QuestionnaireProps = Omit<ComponentProps<"form">, "children" | "onSubmit" | "ref"> & {
  questions: Question[]
  /** Runs once, with every answer. */
  onDone: (answers: Answers) => void
  /** Answers it already has, like in a chat you open again: it shows them instead of asking. */
  answers?: Answers
  nextLabel?: string
  backLabel?: string
  skipLabel?: string
  /** The last question's button. */
  doneLabel?: string
  /** Stands for a question that was skipped. */
  skippedLabel?: string
  /** Says where you are. */
  positionLabel?: (current: number, total: number) => string
}

/** Questions from the assistant, one at a time. A tap answers, and the light moves to the next one. */
export function Questionnaire({
  questions,
  onDone,
  answers,
  nextLabel = "Next",
  backLabel = "Back",
  skipLabel = "Skip",
  doneLabel = "Send",
  skippedLabel = "Skipped",
  positionLabel = (current, total) => `${current} of ${total}`,
  className,
  ...props
}: QuestionnaireProps) {
  const id = useId()
  const root = useRef<HTMLFormElement>(null)
  const inside = useRef<HTMLDivElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  // way: which way it last moved, 1 on, -1 back, 0 not yet.
  const [{ at, way }, setPlace] = useState({ at: 0, way: 0 })
  const [drafts, setDrafts] = useState<Record<string, Draft>>({})
  const [sent, setSent] = useState<Answers | null>(null)
  const done = answers ?? sent

  useEffect(() => () => clearTimeout(timer.current), [])

  // The card grows and shrinks to the question in it.
  useEffect(() => {
    const card = root.current
    const content = inside.current
    if (!card || !content) return
    const sizes = new ResizeObserver(() => {
      card.style.height = `${content.offsetHeight + card.offsetHeight - card.clientHeight}px`
    })
    sizes.observe(content)
    return () => sizes.disconnect()
  }, [])

  // The question you were in is gone, so the keyboard goes on from the new one. Never at first: that would take it from somewhere else.
  useEffect(() => {
    const card = root.current
    if (!card || (way === 0 && !sent)) return
    const next = sent ? card : (card.querySelector<HTMLElement>(PICKED) ?? card.querySelector<HTMLElement>(CONTROL))
    next?.focus({ preventScroll: true })
  }, [at, way, sent])

  const question = questions[at]
  const draft = (question && drafts[question.name]) ?? EMPTY
  const last = at === questions.length - 1
  const answered = answersOf(draft).length > 0

  const go = (to: number) => {
    clearTimeout(timer.current)
    setPlace({ at: to, way: to > at ? 1 : -1 })
  }
  const next = (all = drafts) => {
    if (!last) return go(at + 1)
    const given = Object.fromEntries(questions.map(({ name }) => [name, answersOf(all[name] ?? EMPTY)]))
    setSent(given)
    onDone(given)
  }
  const change = (part: Partial<Draft>) => {
    clearTimeout(timer.current)
    if (question) setDrafts((all) => ({ ...all, [question.name]: { ...EMPTY, ...all[question.name], ...part } }))
  }
  const skip = () => {
    if (!question) return
    const all = { ...drafts, [question.name]: EMPTY }
    setDrafts(all)
    next(all)
  }
  // Your own answer takes the place of the one you picked, unless there can be more than one.
  const own = (typed: string) => change({ typed, own: true, ...(!question?.multiple && { picked: [] }) })

  const choices = question?.options?.map(({ value, label, description }, index) => {
    const name = `${id}-${at}-${index}`
    const shared = {
      value,
      "aria-labelledby": name,
      "aria-describedby": description ? `${name}-more` : undefined,
      className: cn(CHOICE, "cursor-pointer focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"),
      children: (
        <>
          <span className="flex min-w-0 flex-1 flex-col">
            <span id={name}>{label}</span>
            {description && <span id={`${name}-more`} className="text-sm leading-normal text-muted-foreground">{description}</span>}
          </span>
          <Tick boxed={question.multiple} />
        </>
      ),
    }
    return question.multiple ? <Checkbox key={value} {...shared} /> : <Radio key={value} {...shared} />
  })
  const group = {
    "aria-labelledby": `${id}-title`,
    "aria-describedby": [questions.length > 1 && `${id}-place`, question?.description && `${id}-more`].filter(Boolean).join(" ") || undefined,
    className: "flex flex-col gap-2",
  }

  return (
    <form
      noValidate
      data-slot="questionnaire"
      tabIndex={-1}
      {...props}
      ref={root}
      onSubmit={(event) => {
        event.preventDefault()
        event.stopPropagation()
        if (!done && answered) next()
      }}
      className={cn("w-full overflow-clip rounded-xl border border-(--glass-border) bg-(--glass-bg) text-base leading-normal text-foreground transition-[height] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring", EASE, className)}
    >
      <div ref={inside} className="p-4">
        {done ? (
          <Recap questions={questions} answers={done} skippedLabel={skippedLabel} draws={sent !== null} />
        ) : question ? (
          <div className="flex flex-col gap-4">
            {questions.length > 1 && (
              <div className="flex items-center justify-between gap-4">
                <Place names={questions.map(({ name }) => name)} at={at} />
                <p id={`${id}-place`} className="text-xs leading-normal text-muted-foreground tabular-nums">{positionLabel(at + 1, questions.length)}</p>
              </div>
            )}
            <div
              key={question.name}
              className={cn(
                "flex flex-col gap-4 transition-[opacity,translate]",
                EASE,
                way !== 0 && "starting:opacity-0",
                way > 0 && "starting:translate-x-3",
                way < 0 && "starting:-translate-x-3",
              )}
            >
              <div className="flex flex-col gap-1">
                <p id={`${id}-title`} className="font-medium">{question.title}</p>
                {question.description && <p id={`${id}-more`} className="text-sm leading-normal text-muted-foreground">{question.description}</p>}
              </div>
              <div className="flex flex-col gap-2">
                {choices && question.multiple && (
                  <CheckboxGroup {...group} value={draft.picked} onValueChange={(picked) => change({ picked })}>
                    {choices}
                  </CheckboxGroup>
                )}
                {choices && !question.multiple && (
                  <RadioGroup
                    {...group}
                    value={draft.own ? null : (draft.picked[0] ?? null)}
                    onValueChange={(value, { source }) => {
                      change({ picked: value === null ? [] : [value], own: false })
                      // A tap moves on. With the arrow keys you may be on your way to another answer, so there it waits for Enter.
                      if (!last && (source === "mouse" || source === "touch" || source === "pen")) timer.current = setTimeout(() => go(at + 1), NEXT_AFTER)
                    }}
                  >
                    {choices}
                  </RadioGroup>
                )}
                {question.other && (
                  <div data-checked={draft.own && draft.typed.trim() ? "" : undefined} className={cn(CHOICE, "has-[:focus-visible]:outline-hidden has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring")}>
                    <input
                      type="text"
                      autoComplete="off"
                      aria-label={question.other}
                      placeholder={question.other}
                      value={draft.typed}
                      onChange={({ target }) => own(target.value)}
                      // Coming back to what you typed picks it again.
                      onFocus={() => draft.typed.trim() && own(draft.typed)}
                      className="min-w-0 flex-1 bg-(--color-clear) outline-none placeholder:text-muted-foreground"
                    />
                    <Tick boxed={question.multiple} />
                  </div>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2">
              {at > 0 && <Button type="button" size="sm" variant="ghost" onClick={() => go(at - 1)}>{backLabel}</Button>}
              <span className="flex-1" />
              {question.optional && !answered && <Button type="button" size="sm" variant="ghost" onClick={skip}>{skipLabel}</Button>}
              <Button type="submit" size="sm" disabled={!answered} focusableWhenDisabled>{last ? doneLabel : nextLabel}</Button>
            </div>
          </div>
        ) : null}
      </div>
    </form>
  )
}
