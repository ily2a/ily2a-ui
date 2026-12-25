// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import { Diff } from "../diff/diff"
import { diffLines, readPatch } from "../diff/diff-lines"
import { setupDom } from "./setup-dom"

setupDom()
afterEach(cleanup)

const rows = () => [...document.querySelectorAll<HTMLElement>("[data-slot=diff-line]")]
const numbered = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, index) => `line ${from + index}`)

/** The length of the longest run of lines both keep, the slow and certain way. */
function longest(a: string[], b: string[]) {
  const best = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0))
  for (let x = a.length - 1; x >= 0; x--)
    for (let y = b.length - 1; y >= 0; y--) best[x]![y] = a[x] === b[y] ? 1 + best[x + 1]![y + 1]! : Math.max(best[x + 1]![y]!, best[x]![y + 1]!)
  return best[0]![0]!
}

describe("diffLines", () => {
  it("gives both versions back, with as few changes as there can be", () => {
    let seed = 7
    const random = (below: number) => (seed = (seed * 48271) % 2147483647) % below
    for (let round = 0; round < 400; round++) {
      const file = () => Array.from({ length: random(14) }, () => "abcd"[random(4)]!)
      const [a, b] = [file(), file()]
      const lines = diffLines(a.join("\n"), b.join("\n"))
      const side = (kind: string) => lines.filter((line) => line.kind !== kind)
      expect(side("added").map(({ text }) => text)).toEqual(a)
      expect(side("removed").map(({ text }) => text)).toEqual(b)
      expect(side("removed").map(({ number }) => number)).toEqual(b.map((_, index) => index + 1))
      expect(lines.filter(({ kind }) => kind === "same")).toHaveLength(longest(a, b))
    }
  })

  it("reads a new file, a deleted one, and Windows line ends", () => {
    expect(diffLines("", "a\nb\n").map(({ kind }) => kind)).toEqual(["added", "added"])
    expect(diffLines("a\n", "").map(({ kind }) => kind)).toEqual(["removed"])
    expect(diffLines("a\r\nb\r\n", "a\nb\n").map(({ kind }) => kind)).toEqual(["same", "same"])
  })

  it("marks the words that changed, never half of one", () => {
    const [removed, added] = diffLines("const total = price + tax", "const total = price + taxes")
    expect(removed!.text.slice(...removed!.changed!)).toBe("tax")
    expect(added!.text.slice(...added!.changed!)).toBe("taxes")
    // The two faces share the first half of their code.
    const [, smile] = diffLines("say 😀 now please", "say 😃 now please")
    expect(smile!.text.slice(...smile!.changed!)).toBe("😃")
    expect(diffLines("return null", "export default Page")[0]!.changed).toBeUndefined()
  })

  it("gives up on the shortest diff for two huge files with nothing in common, and stays right", () => {
    const [a, b] = [numbered(1, 4000), numbered(5001, 9000)]
    const lines = diffLines(a.join("\n"), b.join("\n"))
    expect(lines).toHaveLength(8000)
  })
})

const PATCH = `diff --git a/src/a.ts b/src/a.ts
index 1..2 100644
--- a/src/a.ts
+++ b/src/a.ts
@@ -10,3 +10,4 @@ function a() {
 keep
--- not a header
+++ nor this
+more
 end
@@ -30 +31 @@
-old
\\ No newline at end of file
+new
diff --git a/src/b.ts b/src/b.ts
--- a/src/b.ts
+++ b/src/b.ts
@@ -1 +1 @@
-x
+y
`

describe("readPatch", () => {
  it("shows every change of a patch whose header miscounts", () => {
    const body = " a\n-b\n+c\n d\n+e\n--- sql\n"
    const second = "@@ -31,1 +31,2 @@\n x\n+y\n"
    for (const count of ["-1,1 +1,1", "-1,4 +1,4", "-1,40 +1,40"]) {
      const { hunks } = readPatch(`--- a/x\n+++ b/x\n@@ ${count} @@\n${body}${second}`)
      expect(hunks.map(({ lines }) => lines.map(({ kind, text }) => kind[0] + text)), count).toEqual([["sa", "rb", "ac", "sd", "ae", "r-- sql"], ["sx", "ay"]])
    }
  })

  it("names a file whose lines stayed, and doesn't take the next one's", () => {
    const rename = "diff --git a/old name.ts b/new name.ts\nsimilarity index 100%\nrename from old name.ts\nrename to new name.ts\n"
    expect(readPatch(rename)).toEqual({ file: "new name.ts", hunks: [] })
    expect(readPatch(`${rename}diff --git a/y b/y\n--- a/y\n+++ b/y\n@@ -1 +1 @@\n-c\n+d\n`)).toEqual({ file: "new name.ts", hunks: [] })
  })

  it("stops at the next file and at an email's signature", () => {
    const one = "--- a/x\n+++ b/x\n@@ -1 +1 @@\n-a\n+b\n"
    for (const rest of ["diff --git a/y b/y\n--- a/y\n+++ b/y\n@@ -1 +1 @@\n-c\n+d\n", "--- a/y\n+++ b/y\n@@ -1 +1 @@\n-c\n+d\n", "-- \n2.51.0\n"]) {
      expect(readPatch(one + rest)).toMatchObject({ file: "x", hunks: [{ lines: [{ text: "a" }, { text: "b" }] }] })
      expect(readPatch(one + rest).hunks[0]!.lines).toHaveLength(2)
    }
  })

  it("reads one file, its numbers and what it left out", () => {
    const { file, hunks } = readPatch(PATCH)
    expect(file).toBe("src/a.ts")
    expect(hunks.map(({ before }) => before)).toEqual([9, 17])
    expect(hunks[0]!.lines.map(({ kind, text, number }) => [kind, text, number])).toEqual([
      ["same", "keep", 10],
      ["removed", "-- not a header", 11],
      ["added", "++ nor this", 11],
      ["added", "more", 12],
      ["same", "end", 13],
    ])
    expect(hunks[1]!.lines.map(({ text }) => text)).toEqual(["old", "new"])
  })

  it("names a file that was deleted, or is new", () => {
    expect(readPatch("--- a/gone.ts\n+++ /dev/null\n@@ -1 +0,0 @@\n-x\n")).toMatchObject({ file: "gone.ts", hunks: [{ before: 0 }] })
    expect(readPatch("--- /dev/null\n+++ b/new.ts\n@@ -0,0 +1 @@\n+x\n")).toMatchObject({ file: "new.ts", hunks: [{ before: 0, lines: [{ number: 1 }] }] })
  })
})

describe("Diff", () => {
  const before = numbered(1, 20).join("\n")
  const after = before.replace("line 10", "line ten")

  it("folds what's far from a change, and hands the focus to what a fold opens", () => {
    render(<Diff title="a.txt" before={before} after={after} />)
    expect(rows()).toHaveLength(8)
    const [fold] = screen.getAllByRole("button", { name: /unchanged lines/ })
    expect(fold!.textContent).toBe("6 unchanged lines")
    fireEvent.click(fold!)
    expect(rows()).toHaveLength(14)
    expect(document.activeElement?.textContent).toContain("line 1")
  })

  it("says added and removed, and counts them", () => {
    render(<Diff title="a.txt" before={before} after={after} />)
    expect(screen.getByText("Added 1, Removed 1")).toBeTruthy()
    expect(rows().find((row) => row.dataset.kind === "added")!.textContent).toContain("Added: line ten")
    expect(screen.getByRole("button", { name: "Copy the new version" })).toBeTruthy()
  })

  it("takes a highlighter's lines, marks words inside them, and drops HTML of another version", () => {
    const html = '<pre><code><span class="line"><span>a &lt; </span><span>b</span></span></code></pre>'
    const { rerender } = render(<Diff before="a < c" after="a < b" highlighted={html} />)
    const added = () => rows().find((row) => row.dataset.kind === "added")!
    expect(added().textContent).toContain("a < b")
    expect(added().querySelector("mark")!.textContent).toBe("b")
    rerender(<Diff before="a < c" after={"a < b\nmore"} highlighted={html} />)
    expect(rows().at(-1)!.textContent).toContain("more")
  })

  it("shows a patch, and folds that don't open", () => {
    render(<Diff patch={PATCH} />)
    expect(screen.getByText("src/a.ts")).toBeTruthy()
    expect(screen.getByText("9 unchanged lines")).toBeTruthy()
    expect(screen.queryByRole("button", { name: /unchanged/ })).toBeNull()
    expect(screen.getByRole("button", { name: "Copy the patch" })).toBeTruthy()
  })

  it("says when nothing changed", () => {
    render(<Diff before="a" after="a" />)
    expect(screen.getByText("No lines changed")).toBeTruthy()
  })
})
