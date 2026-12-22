// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest"
import { MentionInput, toText, type MentionTrigger } from "../mention-input/mention-input"
import { setupDom } from "./setup-dom"

setupDom()
// jsdom has no top layer: show open popups in the page, so their contents count as visible.
beforeAll(() => {
  HTMLElement.prototype.showPopover = () => {}
  HTMLElement.prototype.hidePopover = () => {}
  // The list opens at the caret, which jsdom can't measure.
  Range.prototype.getBoundingClientRect = () => new DOMRect()
  Range.prototype.getClientRects = () => [] as unknown as DOMRectList
  const style = document.createElement("style")
  style.textContent = "[popover] { display: block !important }"
  document.head.append(style)
})
afterEach(cleanup)

const TRIGGERS: MentionTrigger[] = [
  {
    char: "@",
    items: [
      { value: "ines", label: "Inès Moreau", description: "Design" },
      { value: "kofi", label: "Kofi Mensah", description: "Engineering" },
    ],
  },
  { char: "/", type: "command", boundary: "start", items: ["status", "remind"] },
]

// What a browser does as you type: the letter lands in the text, the caret after it, then input fires.
async function type(editor: HTMLElement, text: string) {
  for (const data of text) {
    await act(async () => {
      const before = new InputEvent("beforeinput", { data, inputType: "insertText", bubbles: true, cancelable: true })
      if (!editor.dispatchEvent(before)) return
      const node = editor.lastChild?.nodeType === Node.TEXT_NODE ? (editor.lastChild as Text) : editor.appendChild(document.createTextNode(""))
      node.data += data
      document.getSelection()?.collapse(node, node.data.length)
      document.dispatchEvent(new Event("selectionchange"))
      editor.dispatchEvent(new InputEvent("input", { data, inputType: "insertText", bubbles: true }))
    })
  }
}

describe("MentionInput", () => {
  it("is a multiline text box named by its label, and shows each chip with the character it came from", () => {
    render(
      <MentionInput
        label="Comment"
        triggers={TRIGGERS}
        defaultValue={["Ask ", { type: "mention", value: "ines", label: "Inès Moreau" }, " about it"]}
      />,
    )
    const editor = screen.getByRole("textbox", { name: "Comment" })
    expect(editor.getAttribute("aria-multiline")).toBe("true")
    expect(editor.textContent).toContain("@Inès Moreau")
    // Its character is only seen: the chip reads as "Inès Moreau mention".
    expect(editor.querySelector("[data-slot=token-input-token] [aria-hidden=true]")?.textContent).toBe("@")
    expect(document.querySelector("label[data-floated]")?.textContent).toBe("Comment")
  })

  it("rests its label while empty, and moves it while you write", async () => {
    render(<MentionInput label="Comment" triggers={TRIGGERS} placeholder="Type @ to mention someone" />)
    const editor = screen.getByRole("textbox", { name: "Comment" })
    expect(document.querySelector("label[data-floated]")).toBeNull()
    await act(async () => fireEvent.focus(editor))
    expect(document.querySelector("label[data-floated]")).not.toBeNull()
    await act(async () => fireEvent.blur(editor))
    expect(document.querySelector("label[data-floated]")).toBeNull()
  })

  it("suggests after @, and a pick lands as a token", async () => {
    const onValueChange = vi.fn()
    render(<MentionInput label="Comment" triggers={TRIGGERS} onValueChange={onValueChange} />)
    const editor = screen.getByRole("textbox", { name: "Comment" })
    await act(async () => editor.focus())
    await type(editor, "Hi @ko")
    const option = await screen.findByRole("option", { name: /Kofi Mensah/ })
    expect(option.textContent).toContain("Engineering")
    await act(async () => fireEvent.click(option))
    const value = onValueChange.mock.lastCall?.[0]
    expect(toText(value)).toBe("Hi [@Kofi Mensah](mention:kofi) ")
  })
})
