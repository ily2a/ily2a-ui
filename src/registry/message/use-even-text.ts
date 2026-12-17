import { useEffect, useRef, useState } from "react"

// Words a second when little is waiting, and how long a big burst takes to catch up, in seconds.
const PACE = 14
const CATCH_UP = 0.35

// Chinese and Japanese put no spaces between words, so there each character counts as one.
const WORD = /^\s+|[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]\s*|[^\s\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]+\s*/gu
// Longer than any word: a web address, or a script we can't split. It shows as it comes.
const LONG = 30

/** Where each word ends, with the space after it. With `open`, the last one is left out while the rest of it may still come. */
export function wordEnds(text: string, open = false) {
  const words = [...text.matchAll(WORD)]
  const last = words.at(-1)?.[0] ?? ""
  if (open && last.length < LONG && /[\p{L}\p{N}]$/u.test(last) && !/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]$/u.test(last)) words.pop()
  return words.map((match) => match.index + match[0].length)
}

/** Answers arrive in bursts. This hands the words out evenly instead, a moment behind. */
export function useEvenText(text: string, { live, open }: { live: boolean; open: boolean }) {
  const ends = wordEnds(text, open)
  const total = ends.length
  // What's there at first is shown at once: it didn't just arrive.
  const [shown, setShown] = useState(total)
  // Another answer took its place, or this one was stopped: show what there is.
  if (shown > total || (!live && shown < total)) setShown(total)
  const count = live ? Math.min(shown, total) : total
  const behind = count < total

  const now = useRef({ count, total })
  useEffect(() => {
    now.current = { count, total }
  }, [count, total])

  useEffect(() => {
    if (!behind) return
    let frame = 0
    let last = performance.now()
    let owed = 0
    const tick = (time: number) => {
      const waiting = now.current.total - now.current.count
      // A tab that was hidden comes back after a long frame.
      owed += Math.min(0.1, Math.max(0, time - last) / 1000) * Math.max(PACE, waiting / CATCH_UP)
      last = time
      const words = Math.min(waiting, Math.floor(owed))
      if (words > 0) {
        owed -= words
        now.current.count += words
        setShown(now.current.count)
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [behind])

  return { ends, count, behind }
}
