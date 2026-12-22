import { describe, expect, it } from "vitest"
import { CHANGELOG } from "../changelog"

const lines = CHANGELOG.flatMap((release) => [
  ...(release.breaking ?? []).flatMap(({ change, edit }) => [change, edit]),
  ...(release.added ?? []),
  ...(release.changed ?? []),
  ...(release.fixed ?? []),
])

describe("changelog", () => {
  it("lists each day once, newest first", () => {
    const dates = CHANGELOG.map(({ date }) => date)
    expect(dates.filter((date) => !/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date)))).toEqual([])
    expect(dates).toEqual([...new Set(dates)].sort().reverse())
  })

  it("says what to edit for every breaking change", () => {
    for (const { change, edit } of CHANGELOG.flatMap((release) => release.breaking ?? [])) {
      expect(change.trim(), "a breaking change with no words").not.toBe("")
      expect(edit.trim(), `"${change}" needs what to edit`).not.toBe("")
    }
  })

  it("has something in every release, and code marks that close", () => {
    expect(CHANGELOG.filter((release) => !release.breaking?.length && !release.added?.length && !release.changed?.length && !release.fixed?.length)).toEqual([])
    expect(lines.filter((line) => line.split("`").length % 2 === 0)).toEqual([])
  })

  it("is written like the rest of the docs: no em dashes", () => {
    expect(lines.filter((line) => line.includes("—"))).toEqual([])
  })
})
