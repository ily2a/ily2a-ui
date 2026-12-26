// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest"
import { Accordion, AccordionItem } from "../accordion/accordion"
import { Checkbox, CheckboxGroup } from "../checkbox/checkbox"
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../dropdown-menu/dropdown-menu"
import { FloatingNav } from "../floating-nav/floating-nav"
import { PasswordPage } from "../password-page/password-page"
import { Radio, RadioGroup } from "../radio-group/radio-group"
import { Select } from "../select/select"
import { Switch } from "../switch/switch"
import { Tabs, TabsList, TabsPanel, TabsTab } from "../tabs/tabs"
import { Textarea } from "../textarea/textarea"
import { toast, Toaster } from "../toast/toast"
import { setupDom } from "./setup-dom"

setupDom()
// jsdom has no top layer: show open popups in the page, so their contents count as visible.
beforeAll(() => {
  HTMLElement.prototype.showPopover = () => {}
  HTMLElement.prototype.hidePopover = () => {}
  const style = document.createElement("style")
  style.textContent = "[popover] { display: block !important }"
  document.head.append(style)
})
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

const formData = () => [...new FormData(document.querySelector("form")!).entries()]
const floated = (label: string) => screen.getByText(label).closest("label")!.hasAttribute("data-floated")

describe("Textarea", () => {
  it("is named by its label, which floats on focus and stays up once there's text", () => {
    render(<Textarea label="Message" />)
    const box = screen.getByRole("textbox", { name: "Message" })
    expect(floated("Message")).toBe(false)
    act(() => box.focus())
    expect(floated("Message")).toBe(true)
    fireEvent.input(box, { target: { value: "Hi" } })
    act(() => box.blur())
    expect(floated("Message")).toBe(true)
  })

  it("takes the height you drag its corner to, and goes back on a double-click", () => {
    HTMLElement.prototype.setPointerCapture = () => {}
    const { container, rerender } = render(<Textarea label="Message" />)
    const box = screen.getByRole("textbox", { name: "Message" })
    const grip = () => container.querySelector("[data-slot=textarea-grip]")!
    vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(150)
    fireEvent.pointerDown(grip(), { button: 0, clientY: 100 })
    fireEvent.pointerMove(grip(), { clientY: 180 })
    expect(box.style.minHeight).toBe("230px")
    expect(box.style.maxHeight).toBe("230px")
    fireEvent.pointerMove(grip(), { clientY: -500 })
    expect(box.style.minHeight).toBe("120px")
    fireEvent.pointerUp(grip())
    fireEvent.pointerMove(grip(), { clientY: 400 })
    expect(box.style.minHeight).toBe("120px")
    fireEvent.doubleClick(grip())
    expect(box.style.minHeight).toBe("")
    rerender(<Textarea label="Message" resizable={false} />)
    expect(grip()).toBeNull()
  })
})

describe("Textarea in Firefox", () => {
  it("keeps the first text when it lands in one piece, like dictation or an emoji", () => {
    render(<Textarea label="Message" />)
    const box = screen.getByRole<HTMLTextAreaElement>("textbox", { name: "Message" })
    act(() => box.focus())
    // Firefox shows the default text again in a field nobody wrote to. React sets that text on each render.
    box.defaultValue = "Gone"
    expect(box.value).toBe("")
  })
})

describe("Select", () => {
  it("opens, picks, floats its label and submits", async () => {
    const onValueChange = vi.fn()
    render(
      <form>
        <Select label="Role" name="role" onValueChange={onValueChange} items={["Designer", { value: "eng", label: "Engineer" }]} />
      </form>,
    )
    const trigger = screen.getByRole("combobox", { name: "Role" })
    expect(floated("Role")).toBe(false)
    fireEvent.click(trigger)
    fireEvent.click(await screen.findByRole("option", { name: "Engineer" }))
    expect(onValueChange.mock.calls[0]![0]).toBe("eng")
    expect(trigger.textContent).toContain("Engineer")
    expect(floated("Role")).toBe(true)
    expect(formData()).toEqual([["role", "eng"]])
  })

  it("shows a default's label before it has ever opened", () => {
    render(<Select label="Plan" defaultValue="pro" items={[{ type: "group", label: "Paid", items: [{ value: "pro", label: "Pro plan" }] }]} />)
    expect(screen.getByRole("combobox", { name: "Plan" }).textContent).toContain("Pro plan")
    expect(floated("Plan")).toBe(true)
  })
})

describe("Checkbox", () => {
  it("toggles from its label and submits", () => {
    render(<form><Checkbox label="Terms" name="terms" value="yes" /></form>)
    const box = screen.getByRole("checkbox", { name: "Terms" })
    fireEvent.click(screen.getByText("Terms"))
    expect(box.getAttribute("aria-checked")).toBe("true")
    expect(formData()).toEqual([["terms", "yes"]])
  })

  it("has a parent that's mixed until every box is checked", async () => {
    render(
      <CheckboxGroup label="Mail" defaultValue={["a"]}>
        <Checkbox parent label="All" />
        <Checkbox value="a" label="A" />
        <Checkbox value="b" label="B" />
      </CheckboxGroup>,
    )
    expect(screen.getByRole("group", { name: "Mail" })).toBeTruthy()
    const all = screen.getByRole("checkbox", { name: "All" })
    await waitFor(() => expect(all.getAttribute("aria-checked")).toBe("mixed"))
    fireEvent.click(all)
    expect(screen.getByRole("checkbox", { name: "B" }).getAttribute("aria-checked")).toBe("true")
  })

  it("turns its dash into a tick, one mark at a time", async () => {
    render(
      <CheckboxGroup label="Mail" allValues={["a", "b"]} defaultValue={["a"]}>
        <Checkbox parent label="All" />
        <Checkbox value="a" label="A" />
        <Checkbox value="b" label="B" />
      </CheckboxGroup>,
    )
    const all = screen.getByRole("checkbox", { name: "All" })
    // Mixed from the first render, not after its boxes report in.
    expect(all.getAttribute("aria-checked")).toBe("mixed")
    const marks = all.querySelectorAll("path")
    expect(marks).toHaveLength(1)
    const dash = marks[0]?.getAttribute("d")
    const tick = screen.getByRole("checkbox", { name: "A" }).querySelector("path")?.getAttribute("d")
    expect(dash).not.toBe(tick)
    fireEvent.click(all)
    await waitFor(() => expect(marks[0]?.getAttribute("d")).toBe(tick))
  })

  it("shows your error", () => {
    render(<Checkbox label="Terms" error="Tick it" />)
    expect(screen.getByText("Tick it")).toBeTruthy()
    expect(screen.getByRole("checkbox").getAttribute("aria-invalid")).toBe("true")
  })
})

describe("RadioGroup", () => {
  it("is named by its label and keeps one picked", () => {
    render(<RadioGroup label="Reply by" defaultValue="email"><Radio value="email" label="Email" /><Radio value="call" label="Call" /></RadioGroup>)
    expect(screen.getByRole("radiogroup", { name: "Reply by" })).toBeTruthy()
    fireEvent.click(screen.getByText("Call"))
    expect(screen.getByRole("radio", { name: "Call" }).getAttribute("aria-checked")).toBe("true")
    expect(screen.getByRole("radio", { name: "Email" }).getAttribute("aria-checked")).toBe("false")
  })
})

describe("Switch", () => {
  it("flips from its label, and not when disabled", () => {
    const { rerender } = render(<Switch label="Digest" />)
    fireEvent.click(screen.getByText("Digest"))
    expect(screen.getByRole("switch", { name: "Digest" }).getAttribute("aria-checked")).toBe("true")
    rerender(<Switch label="Digest" disabled />)
    fireEvent.click(screen.getByText("Digest"))
    expect(screen.getByRole("switch").getAttribute("aria-checked")).toBe("true")
  })
})

describe("Tabs", () => {
  it("starts on the first tab and moves with the arrow keys", () => {
    render(
      <Tabs>
        <TabsList aria-label="Steps"><TabsTab value="a">A</TabsTab><TabsTab value="b">B</TabsTab></TabsList>
        <TabsPanel value="a">First</TabsPanel>
        <TabsPanel value="b">Second</TabsPanel>
      </Tabs>,
    )
    const first = screen.getByRole("tab", { name: "A" })
    expect(first.getAttribute("aria-selected")).toBe("true")
    act(() => first.focus())
    fireEvent.keyDown(first, { key: "ArrowRight" })
    expect(screen.getByRole("tab", { name: "B" }).getAttribute("aria-selected")).toBe("true")
    expect(screen.getByText("Second")).toBeTruthy()
  })
})

describe("Accordion", () => {
  it("opens one row at a time, under the heading level you pick", () => {
    render(<Accordion defaultValue={["a"]}><AccordionItem value="a" title="A" headingLevel={2}>First</AccordionItem><AccordionItem value="b" title="B">Second</AccordionItem></Accordion>)
    expect(screen.getByRole("heading", { level: 2, name: "A" })).toBeTruthy()
    fireEvent.click(screen.getByRole("button", { name: "B" }))
    expect(screen.getByRole("button", { name: "A" }).getAttribute("aria-expanded")).toBe("false")
    expect(screen.getByRole("button", { name: "B" }).getAttribute("aria-expanded")).toBe("true")
  })
})

describe("DropdownMenu", () => {
  it("runs an action, and stays open for a setting", async () => {
    const onSelect = vi.fn()
    render(
      <DropdownMenu>
        <DropdownMenuTrigger>Open</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuCheckboxItem value="drafts">Drafts</DropdownMenuCheckboxItem>
          <DropdownMenuItem icon={<svg />} onSelect={onSelect}>Rename</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    )
    const trigger = screen.getByRole("button", { name: "Open" })
    fireEvent.click(trigger)
    const drafts = await screen.findByRole("menuitemcheckbox", { name: "Drafts" })
    fireEvent.click(drafts)
    expect(drafts.getAttribute("aria-checked")).toBe("true")
    expect(trigger.getAttribute("aria-expanded")).toBe("true")
    fireEvent.click(screen.getByRole("menuitem", { name: "Rename" }))
    expect(onSelect).toHaveBeenCalledOnce()
    expect(trigger.getAttribute("aria-expanded")).toBe("false")
  })
})

describe("Toaster", () => {
  it("shows a toast, turns it into another and runs its action", async () => {
    const undo = vi.fn()
    render(<Toaster />)
    let id = ""
    act(() => { id = String(toast.loading("Sending")) })
    expect(await screen.findByText("Sending")).toBeTruthy()
    act(() => { toast.update(id, { title: "Sent", type: "success", action: { label: "Undo", onAction: undo } }) })
    expect(document.querySelector("[data-slot=toast]")?.getAttribute("data-type")).toBe("success")
    fireEvent.click(screen.getByRole("button", { name: "Undo" }))
    expect(undo).toHaveBeenCalledOnce()
    act(() => { toast.dismiss() })
  })
})

describe("FloatingNav", () => {
  it("is a named list of links that marks the current one", () => {
    render(<FloatingNav floating={false} current="/work" items={[{ label: "Work", href: "/work", icon: <svg /> }, { label: "About", href: "/about" }]} />)
    expect(screen.getByRole("navigation", { name: "Main" })).toBeTruthy()
    expect(screen.getByRole("link", { name: "Work" }).getAttribute("aria-current")).toBe("page")
    expect(screen.getByRole("link", { name: "About" }).hasAttribute("aria-current")).toBe(false)
  })

  it("moves focus to the section it glides to", () => {
    vi.spyOn(window, "scrollTo").mockImplementation(() => {})
    render(<><section id="work">Work</section><FloatingNav floating={false} items={[{ label: "Go", href: "#work" }]} /></>)
    fireEvent.click(screen.getByRole("link", { name: "Go" }))
    expect(document.activeElement?.id).toBe("work")
  })
})

describe("PasswordPage", () => {
  const field = () => screen.getByLabelText("Got the password?") as HTMLInputElement
  const send = (password: string) => {
    fireEvent.input(field(), { target: { value: password } })
    fireEvent.submit(document.querySelector("form")!)
  }

  it("empties the field and says so when it's wrong", async () => {
    render(<PasswordPage onUnlock={async () => false} />)
    send("nope")
    expect(await screen.findByText("Wrong password. Try again.")).toBeTruthy()
    expect(field().value).toBe("")
    expect(document.activeElement).toBe(field())
  })

  it("waits after too many tries, until you type again", async () => {
    render(<PasswordPage onUnlock={async () => "limited"} />)
    send("nope")
    expect(await screen.findByText(/Too many tries/)).toBeTruthy()
    const button = screen.getByRole("button", { name: "Unlock" }) as HTMLButtonElement
    expect(button.disabled).toBe(true)
    fireEvent.input(field(), { target: { value: "again" } })
    expect(button.disabled).toBe(false)
  })

  it("says when the check itself fails", async () => {
    render(<PasswordPage onUnlock={() => Promise.reject(new Error("offline"))} />)
    send("please")
    expect(await screen.findByText(/didn't go through/)).toBeTruthy()
  })

  it("checks once per submit, then opens", async () => {
    const onUnlock = vi.fn(async () => true)
    const onUnlocked = vi.fn()
    render(<PasswordPage onUnlock={onUnlock} onUnlocked={onUnlocked} />)
    send("please")
    fireEvent.submit(document.querySelector("form")!)
    await waitFor(() => expect(onUnlocked).toHaveBeenCalledOnce(), { timeout: 2000 })
    expect(onUnlock).toHaveBeenCalledOnce()
    expect(screen.getByText("Unlocked")).toBeTruthy()
  })

  it("locks the field while it checks, and keeps the focus there", async () => {
    let finish = (_ok: boolean) => {}
    render(<PasswordPage onUnlock={() => new Promise((resolve) => { finish = resolve })} />)
    field().focus()
    send("please")
    expect(field().readOnly).toBe(true)
    expect(field().disabled).toBe(false)
    expect(document.activeElement).toBe(field())
    finish(false)
    expect(await screen.findByText("Wrong password. Try again.")).toBeTruthy()
    expect(field().readOnly).toBe(false)
  })
})
