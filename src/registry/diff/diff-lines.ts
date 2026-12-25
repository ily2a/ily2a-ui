export interface DiffLine {
  kind: "same" | "added" | "removed"
  text: string
  /** Its number: in the old file for a removed line, in the new one for the rest. */
  number: number
  /** The part that changed, when the line was edited rather than replaced: from, to. */
  changed?: [number, number]
}

/** Lines in a row. before: how many unchanged lines a patch left out above it. */
export interface DiffHunk {
  before: number
  lines: DiffLine[]
}

// Past this many changes, finding the shortest diff costs more than it tells: what's left counts as replaced.
const MOST_CHANGES = 1500
// Half of an emoji counts as a letter, so none is cut in two.
const LETTER = /[\p{L}\p{N}\p{Cs}_]/u

export const linesOf = (text: string) => {
  const lines = text.split(/\r?\n/)
  if (lines.at(-1) === "") lines.pop()
  return lines
}

/** Which lines of each side stay, as pairs of indexes. Myers' shortest edit script. */
function common(a: string[], b: string[]): [number, number][] {
  const most = Math.min(a.length + b.length, MOST_CHANGES)
  const trail: Int32Array[] = []
  const reach = new Int32Array(2 * most + 3)
  const middle = most + 1
  for (let changes = 0; changes <= most; changes++) {
    trail.push(reach.slice(middle - changes - 1, middle + changes + 2))
    for (let k = -changes; k <= changes; k += 2) {
      const down = k === -changes || (k !== changes && reach[middle + k - 1]! < reach[middle + k + 1]!)
      let x = down ? reach[middle + k + 1]! : reach[middle + k - 1]! + 1
      while (x < a.length && x - k < b.length && a[x] === b[x - k]) x++
      reach[middle + k] = x
      if (x >= a.length && x - k >= b.length) return walkBack(trail, a.length, b.length)
    }
  }
  return []
}

function walkBack(trail: Int32Array[], x: number, y: number) {
  const pairs: [number, number][] = []
  for (let changes = trail.length - 1; changes >= 0; changes--) {
    const reach = trail[changes]!
    const at = (k: number) => reach[k + changes + 1]!
    const k = x - y
    const from = k === -changes || (k !== changes && at(k - 1) < at(k + 1)) ? k + 1 : k - 1
    const fromX = changes === 0 ? 0 : at(from)
    const fromY = changes === 0 ? 0 : fromX - from
    while (x > fromX && y > fromY) pairs.push([--x, --y])
    x = fromX
    y = fromY
  }
  return pairs.reverse()
}

/** Where two versions of a line differ, to the nearest word. Nothing if they have too little in common. */
function edited(a: string, b: string): { a: [number, number]; b: [number, number] } | null {
  const short = Math.min(a.length, b.length)
  const letter = (line: string, at: number) => LETTER.test(line[at] ?? "")
  let start = 0
  while (start < short && a[start] === b[start]) start++
  while (start > 0 && letter(a, start - 1) && (letter(a, start) || letter(b, start))) start--
  let end = 0
  while (end < short - start && a[a.length - 1 - end] === b[b.length - 1 - end]) end++
  while (end > 0 && letter(a, a.length - end) && (letter(a, a.length - end - 1) || letter(b, b.length - end - 1))) end--
  const kept = (a.slice(0, start) + a.slice(a.length - end)).trim().length
  if (kept * 3 < Math.max(a.trim().length, b.trim().length)) return null
  return { a: [start, a.length - end], b: [start, b.length - end] }
}

/** Marks what changed inside the lines of a block that has as many old lines as new ones. */
function mark(lines: DiffLine[]) {
  for (let at = 0; at < lines.length; ) {
    if (lines[at]!.kind === "same") {
      at++
      continue
    }
    const block: DiffLine[] = []
    while (at < lines.length && lines[at]!.kind !== "same") block.push(lines[at++]!)
    const removed = block.filter(({ kind }) => kind === "removed")
    const added = block.filter(({ kind }) => kind === "added")
    if (removed.length !== added.length) continue
    removed.forEach((line, index) => {
      const both = edited(line.text, added[index]!.text)
      if (!both) return
      if (both.a[1] > both.a[0]) line.changed = both.a
      if (both.b[1] > both.b[0]) added[index]!.changed = both.b
    })
  }
  return lines
}

/** Every line of both versions, in order, with the old ones over the new ones where they differ. */
export function diffLines(before: string, after: string): DiffLine[] {
  const a = linesOf(before)
  const b = linesOf(after)
  // Most of a file is the same at both ends: only the middle needs work.
  let start = 0
  while (start < a.length && start < b.length && a[start] === b[start]) start++
  let end = 0
  while (end < a.length - start && end < b.length - start && a[a.length - 1 - end] === b[b.length - 1 - end]) end++
  const middle = common(a.slice(start, a.length - end), b.slice(start, b.length - end))

  const lines: DiffLine[] = []
  let x = 0
  let y = 0
  const upTo = (nextX: number, nextY: number) => {
    while (x < nextX) lines.push({ kind: "removed", text: a[x]!, number: ++x })
    while (y < nextY) lines.push({ kind: "added", text: b[y]!, number: ++y })
  }
  const same = () => {
    lines.push({ kind: "same", text: b[y]!, number: y + 1 })
    x++
    y++
  }
  while (x < start) same()
  for (const [nextX, nextY] of middle) {
    upTo(start + nextX, start + nextY)
    same()
  }
  upTo(a.length - end, b.length - end)
  while (y < b.length) same()
  return mark(lines)
}

/** Reads one file's patch, as git writes it. A model can miscount the lines in a header, so no line is dropped for being one too many. */
export function readPatch(patch: string): { file?: string; hunks: DiffHunk[] } {
  const hunks: DiffHunk[] = []
  let file: string | undefined
  let removed: string | undefined
  let started = false
  let x = 0
  let y = 0
  let leftX = 0
  let leftY = 0
  const all = linesOf(patch)
  for (const [index, line] of all.entries()) {
    const lines = hunks.at(-1)?.lines
    const counted = leftX > 0 || leftY > 0
    // Every line of a file starts with a space, a + or a -, so this is always a header.
    const head = /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/.exec(line)
    if (head) {
      const [startX, startY] = [Number(head[1]), Number(head[3])]
      leftX = Number(head[2] ?? 1)
      leftY = Number(head[4] ?? 1)
      // A side with no lines names the line before it.
      const nextX = leftX === 0 ? startX + 1 : startX
      const nextY = leftY === 0 ? startY + 1 : startY
      hunks.push({ before: Math.max(0, nextY - 1 - y), lines: [] })
      x = nextX - 1
      y = nextY - 1
    } else if (line.startsWith("diff --git ")) {
      // The next file's: this reads one.
      if (started || lines) break
      started = true
      // A rename or a picture has no other line with its name.
      file = / b\/(.+)$/.exec(line)?.[1]
    } else if (!lines) {
      if (line.startsWith("--- ")) removed = line.slice(4)
      if (line.startsWith("+++ ")) {
        const name = line.slice(4) === "/dev/null" ? removed : line.slice(4)
        file = name?.replace(/^[ab]\//, "").replace(/\t.*$/, "")
      }
    } else if (!counted && (line === "-- " || (line.startsWith("--- ") && all[index + 1]?.startsWith("+++ ") && all[index + 2]?.startsWith("@@ ")))) {
      // An emailed patch's signature, or the next file's without git's own line.
      break
    } else if (line.startsWith("-")) {
      lines.push({ kind: "removed", text: line.slice(1), number: ++x })
      leftX--
    } else if (line.startsWith("+")) {
      lines.push({ kind: "added", text: line.slice(1), number: ++y })
      leftY--
    } else if (!line.startsWith("\\") && (counted || line.startsWith(" "))) {
      x++
      lines.push({ kind: "same", text: line.replace(/^ /, ""), number: ++y })
      leftX--
      leftY--
    }
  }
  for (const { lines } of hunks) mark(lines)
  return { file, hunks }
}
