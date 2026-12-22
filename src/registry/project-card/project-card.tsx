"use client"

import { motion, useReducedMotion, type MotionProps, type Transition, type Variants } from "motion/react"
import { createElement, useSyncExternalStore, type ComponentProps, type CSSProperties, type ElementType, type ReactElement, type ReactNode } from "react"
import { cn } from "@/lib/utils"

const EASE_OUT = [0.23, 1, 0.32, 1] as const
const SPRING_SNAP: Transition = { type: "spring", duration: 0.18, bounce: 0 }
const TOUCH_PRESS = { scale: 0.97 }

const overlay: Variants = {
  rest: { opacity: 0 },
  hover: { opacity: 1, transition: { duration: 0.2, ease: EASE_OUT } },
}
const secondImage: Variants = {
  rest: { opacity: 0 },
  hover: { opacity: 1, transition: { duration: 0.3, ease: EASE_OUT } },
}
const RISE = { duration: 0.2, ease: EASE_OUT, delay: 0.1 }
const rise: Variants = {
  rest: { opacity: 0, y: 12 },
  hover: { opacity: 1, y: 0, transition: RISE },
}
// Reduced motion: it only fades, and moves while it's hidden. It rests in the
// same place, because the server can't know about reduced motion.
const fade: Variants = {
  rest: { opacity: 0, y: 12, transition: { duration: 0.2, ease: EASE_OUT, y: { duration: 0, delay: 0.2 } } },
  hover: { opacity: 1, y: 0, transition: { ...RISE, y: { duration: 0 } } },
}

// The hover blur: seven bands down the card, each twice as blurred as the one
// above, from 0.5px to 32px, so the picture melts into the text.
const BLUR_LADDER = [0.5, 1, 2, 4, 8, 16, 32].map((blur, i, all) => {
  const stop = (n: number) => `${n * 12.5}%`
  const solid = `transparent ${stop(i)}, black ${stop(i + 1)}, black ${stop(i + 2)}`
  const mask = `linear-gradient(${i < all.length - 2 ? `${solid}, transparent ${stop(i + 3)}` : solid})`
  const style: CSSProperties = {
    backdropFilter: `blur(${blur}px)`,
    WebkitBackdropFilter: `blur(${blur}px)`,
    maskImage: mask,
    WebkitMaskImage: mask,
  }
  return { blur, style }
})

const FINE_POINTER = "(any-hover: hover) and (any-pointer: fine)"
function useIsTouch() {
  return !useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia(FINE_POINTER)
      query.addEventListener("change", onChange)
      return () => query.removeEventListener("change", onChange)
    },
    () => window.matchMedia(FINE_POINTER).matches,
    () => true,
  )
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

function TagList({ tags, className }: { tags: string[]; className?: string }) {
  if (!tags.length) return null
  return (
    <ul role="list" className={cn("flex flex-wrap gap-1.5", className)}>
      {tags.map((tag) => (
        <li key={tag} className="rounded-lg bg-primary px-3 py-1.25 text-sm leading-[1.4] font-medium tracking-[-0.01em] text-primary-foreground">
          {tag}
        </li>
      ))}
    </ul>
  )
}

export type ProjectCardProps = Omit<ComponentProps<"a">, keyof MotionProps | "ref" | "title" | "children"> & {
  title: string
  description?: string
  tags?: string[]
  /** The picture, like <img> or next/image with `fill`. It covers the 16:10 frame. */
  image: ReactNode
  /** A second picture that fades in on hover. */
  hoverImage?: ReactNode
  /** The title's heading level, to fit your page's outline. */
  headingLevel?: 2 | 3 | 4
  /** The element to render, like a router link: `render={<Link href="/work/one" />}`. */
  render?: ReactElement<Record<string, unknown>>
}

// With a mouse, on a card 320px wide or more: a plain picture, and the text
// rises over it on hover or keyboard focus. Touch has no hover and a narrow
// card has no room, so there the tags sit on the picture and the text below.
export function ProjectCard({
  title,
  description,
  tags = [],
  image,
  hoverImage,
  headingLevel = 3,
  render: renderProp,
  className,
  ...rest
}: ProjectCardProps) {
  const render = unwrap(renderProp)
  const touch = useIsTouch()
  const reduced = useReducedMotion()
  const Heading = `h${headingLevel}` as const

  return createElement(
    motionTag((render?.type as ElementType | undefined) ?? "a"),
    {
      ...render?.props,
      ...rest,
      initial: "rest",
      animate: "rest",
      whileHover: "hover",
      whileFocus: "hover",
      whileTap: touch ? TOUCH_PRESS : undefined,
      transition: SPRING_SNAP,
      className: cn(
        "@container block touch-manipulation rounded-xl no-underline",
        "focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ring",
        render?.props.className as string | undefined,
        className,
      ),
    },
    <div className="relative aspect-16/10 w-full overflow-hidden rounded-xl">
      <div className="absolute inset-0 *:size-full *:object-cover">{image}</div>
      {hoverImage && (
        <motion.div
          aria-hidden="true"
          variants={secondImage}
          className="absolute inset-0 hidden *:size-full *:object-cover @xs:[@media(any-hover:hover)_and_(any-pointer:fine)]:block"
        >
          {hoverImage}
        </motion.div>
      )}

      <div className="pointer-events-none absolute inset-0 hidden @xs:[@media(any-hover:hover)_and_(any-pointer:fine)]:block">
        <motion.div aria-hidden="true" variants={overlay} className="absolute inset-0">
          {/* Each band has the corners too: Chrome doesn't clip a masked backdrop blur to the frame's. */}
          {BLUR_LADDER.map(({ blur, style }) => (
            <div key={blur} className="absolute inset-0 rounded-xl" style={style} />
          ))}
        </motion.div>
        <motion.div
          aria-hidden="true"
          variants={overlay}
          className="absolute inset-0 bg-linear-to-b from-transparent from-20% to-(--scrim)"
        />
        <motion.div
          variants={reduced ? fade : rise}
          className="absolute inset-0 flex flex-col justify-end gap-3 p-6 text-(--on-scrim)"
        >
          <TagList tags={tags} />
          <div className="flex flex-col gap-2">
            <Heading className="text-xl leading-[1.3] font-bold tracking-[-0.01em] text-balance @md:text-2xl">{title}</Heading>
            {description && <p className="leading-[1.5] text-pretty opacity-75">{description}</p>}
          </div>
        </motion.div>
      </div>

      <TagList
        tags={tags}
        className="absolute inset-x-3 bottom-3 @xs:[@media(any-hover:hover)_and_(any-pointer:fine)]:hidden"
      />
      {/* On top: an outline on the picture itself would paint under it. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-xl outline-1 -outline-offset-1 outline-(--image-outline)"
      />
    </div>,
    <div className="flex flex-col gap-2 px-1 pt-2.5 text-foreground @xs:[@media(any-hover:hover)_and_(any-pointer:fine)]:hidden">
      <Heading className="text-lg leading-[1.3] font-bold tracking-[-0.01em] text-balance">{title}</Heading>
      {description && <p className="leading-[1.5] text-pretty opacity-75">{description}</p>}
    </div>,
  )
}
