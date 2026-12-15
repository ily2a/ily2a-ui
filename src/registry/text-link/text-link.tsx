"use client"

import { motion, type MotionProps, type Transition } from "motion/react"
import { createElement, type ComponentProps, type ElementType, type ReactElement, type ReactNode } from "react"
import { cn } from "@/lib/utils"

const SPRING_SNAP: Transition = { type: "spring", duration: 0.18, bounce: 0 }

const variants = {
  /** A way out, like on a 404 or an error screen: bold, underlined, still. */
  action: "text-base leading-[1.2] font-bold tracking-[-0.01em] whitespace-nowrap text-primary underline",
  /** A link inside copy: underlined 4px below, breaking anywhere so a long URL can't overflow. */
  content: "text-primary underline underline-offset-4 wrap-anywhere",
  /** A standalone link in a list or a navbar, with a 36px-tall target. */
  nav: "inline-flex h-9 items-center px-1.5 text-base leading-[1.2] font-medium tracking-[-0.01em] whitespace-nowrap no-underline",
} as const

export type TextLinkVariant = keyof typeof variants

const motionByVariant: Record<TextLinkVariant, MotionProps> = {
  action: {},
  content: { whileHover: { opacity: 0.75 }, transition: SPRING_SNAP },
  nav: {
    initial: { color: "var(--foreground)" },
    animate: { color: "var(--foreground)" },
    whileHover: { color: "var(--primary)" },
    whileTap: { color: "var(--primary)" },
    transition: SPRING_SNAP,
  },
}

const motionTags = new Map<ElementType, ElementType>()
function motionTag(type: ElementType): ElementType {
  let tag = motionTags.get(type)
  if (!tag) {
    tag = motion.create(type as "a") as ElementType
    motionTags.set(type, tag)
  }
  return tag
}

// An element passed from a server component reaches the client as a lazy
// wrapper; React unwraps it this way itself.
const LAZY = Symbol.for("react.lazy")
interface LazyElement {
  $$typeof: symbol
  _payload: unknown
  _init: (payload: unknown) => unknown
}
function unwrap(node: ReactElement<Record<string, unknown>> | undefined) {
  let value: unknown = node
  while ((value as LazyElement | undefined)?.$$typeof === LAZY) {
    const lazy = value as LazyElement
    value = lazy._init(lazy._payload)
  }
  return value as ReactElement<Record<string, unknown>> | undefined
}

export type TextLinkProps = Omit<ComponentProps<"a">, keyof MotionProps | "ref"> &
  MotionProps & {
    variant?: TextLinkVariant
    /** The element to render, like a router link: `render={<Link href="/work" />}`. */
    render?: ReactElement<Record<string, unknown>>
  }

export function TextLink({ variant = "content", render: renderProp, className, children, ...rest }: TextLinkProps) {
  const render = unwrap(renderProp)
  return createElement(
    motionTag((render?.type as ElementType | undefined) ?? "a"),
    {
      ...motionByVariant[variant],
      ...render?.props,
      ...rest,
      className: cn(
        "rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        variants[variant],
        render?.props.className as string | undefined,
        className,
      ),
    },
    children as ReactNode,
  )
}
