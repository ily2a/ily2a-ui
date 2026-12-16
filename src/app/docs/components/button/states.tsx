"use client"

import type { ReactNode } from "react"
import { ArrowUpIcon, CloseIcon, MenuIcon } from "@/components/docs/icons"
import { Button, type ButtonProps, type ButtonVariant } from "@/registry/button/button"

// Every look in every state. Hover and press only exist under a pointer, so
// those two columns are drawn here from the same variables: keep them in step
// with button.tsx. Focus is drawn too; disabled and loading are the real ones.

type Look = Pick<ButtonProps, "className" | "animate">

const ctaPressed = [
  "inset 0 0 0 1px var(--primary)",
  "inset 0 3px 6px var(--primary)",
  "inset 0 -3px 6px var(--primary)",
  "inset 3px 0 6px var(--primary)",
  "inset -3px 0 6px var(--primary)",
].join(", ")

const iconPressed = [
  "inset -4px 0 4px var(--icon-button-shade)",
  "inset 4px 0 4px var(--icon-button-shade)",
  "inset 0 -4px 4px var(--icon-button-shade)",
  "inset 0 4px 4px var(--icon-button-shade)",
].join(", ")

const ROWS: { variant: ButtonVariant; content: ReactNode; icon?: boolean; hover: Look; pressed: Look }[] = [
  { variant: "primary", content: "Save", hover: { className: "bg-(--primary-hover)" }, pressed: { className: "scale-97 bg-(--primary-hover)" } },
  { variant: "dark", content: "Save", hover: { className: "bg-(--spotlight-button-dark-hover)" }, pressed: { className: "scale-97 bg-(--spotlight-button-dark-hover)" } },
  { variant: "cta", content: "Save", hover: { className: "-translate-y-px" }, pressed: { animate: { boxShadow: ctaPressed } } },
  { variant: "glass", content: "Save", hover: { className: "-translate-y-px border-(--border-hover)" }, pressed: { className: "border-(--border-hover)" } },
  { variant: "surface", content: "Save", hover: { className: "border-(--border-hover)" }, pressed: { className: "scale-97 border-(--border-hover)" } },
  { variant: "destructive", content: "Delete", hover: { className: "-translate-y-px border-(--border-hover)" }, pressed: { className: "border-(--border-hover)" } },
  { variant: "sweep", content: "Unlock", hover: { className: "bg-position-[100%_0%] text-(--on-sweep-button-hover)" }, pressed: { className: "scale-97 bg-position-[100%_0%] text-(--on-sweep-button-hover)" } },
  { variant: "back-to-top", content: <ArrowUpIcon />, icon: true, hover: { className: "bg-(--back-to-top-hover)" }, pressed: { className: "scale-97 bg-(--back-to-top-hover)" } },
  {
    variant: "ghost",
    content: <MenuIcon />,
    icon: true,
    hover: { animate: { borderColor: "var(--icon-button-border-hover)", color: "var(--on-icon-button-hover)" } },
    pressed: { animate: { borderColor: "var(--icon-button-border-pressed)", backgroundColor: "var(--card)", color: "var(--on-icon-button-pressed)", boxShadow: iconPressed } },
  },
  {
    variant: "close",
    content: <CloseIcon />,
    icon: true,
    hover: { animate: { backgroundColor: "var(--close-button-hover)", borderColor: "var(--close-button-border-hover)", color: "var(--on-close-button-hover)" } },
    pressed: {
      animate: {
        backgroundColor: "var(--close-button-pressed)",
        borderColor: "var(--close-button-border-pressed)",
        color: "var(--on-close-button-pressed)",
        boxShadow: "inset 0 -3px 3px var(--close-button-shade), inset 0 2px 3px var(--close-button-shade)",
      },
    },
  },
]

const HEAD = "px-2 pb-3 font-mono text-13 font-normal text-muted-foreground"

export function ButtonStates() {
  return (
    // Focusable, so a keyboard can scroll it on a phone-sized window.
    // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- see above
    <div role="region" aria-label="Every variant in every state" tabIndex={0} className="relative w-full overflow-x-auto rounded-focus">
      <table className="mx-auto border-separate border-spacing-0">
        <thead>
          <tr>
            <th scope="col" className={`${HEAD} text-left`}>variant</th>
            {["default", "hover", "pressed", "focus", "disabled", "loading"].map((state) => <th key={state} scope="col" className={HEAD}>{state}</th>)}
          </tr>
        </thead>
        <tbody>
          {ROWS.map(({ variant, content, icon, hover, pressed }) => {
            const shared = { variant, size: icon ? "icon" : "default", "aria-label": icon ? variant : undefined, children: content } as const
            const drawn: [string, ButtonProps][] = [
              ["hover", hover],
              ["pressed", pressed],
              ["focus", { className: "outline-2 outline-offset-3 outline-ring" }],
              ["disabled", { disabled: true }],
              ["loading", { loading: true }],
            ]
            return (
              <tr key={variant}>
                <th scope="row" className="py-2.5 pr-2 pl-2 text-left font-mono text-13 font-normal whitespace-nowrap text-muted-foreground">{variant}</th>
                <td className="px-2 py-2.5 text-center"><Button {...shared} /></td>
                {drawn.map(([state, props]) => (
                  <td key={state} className="px-2 py-2.5 text-center">
                    <span className="sr-only">{`${variant}, ${state}`}</span>
                    <span inert><Button {...shared} initial={false} {...props} /></span>
                  </td>
                ))}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
