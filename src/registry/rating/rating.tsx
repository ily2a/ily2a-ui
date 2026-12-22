"use client"

import { Field, FieldDescription, FieldError, FieldLabel } from "@ui-sdk/react/field"
import { Rating as SdkRating, RatingItem } from "@ui-sdk/react/rating"
import { useState, type ComponentProps, type CSSProperties, type ReactNode } from "react"
import { cn } from "@/lib/utils"

const EASE = "ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"
const MESSAGE = "text-xs leading-normal"
const NAME = "text-sm leading-normal font-medium text-foreground"
const SVG = { "aria-hidden": true, viewBox: "0 0 24 24", fill: "none", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" } as const
// Hugeicons star.
const STAR =
  "M12.7972 2.90494C13.2554 3.57043 13.9479 4.70769 14.6514 6.04507C15.1942 7.07701 15.4657 7.59298 15.8551 7.86959C16.2444 8.14621 16.812 8.2313 17.9472 8.40149C19.5204 8.63736 20.6806 8.89214 21.3467 9.05516C21.735 9.15017 21.9976 9.50036 21.9976 9.9001C21.9976 10.1262 21.9127 10.344 21.7606 10.5113C21.0637 11.2777 20.3487 12.0836 19.4701 12.961C18.605 13.8249 18.1724 14.2569 18.0253 14.7261C17.8781 15.1954 17.9834 15.7792 18.1939 16.9469C18.3735 17.9433 18.5569 19.1306 18.6921 20.4219C18.7528 21.0024 18.2921 21.5 17.7085 21.5C17.6522 21.5 17.5967 21.4962 17.542 21.4824C17.0502 21.3578 15.919 20.7845 14.1246 19.7243C13.0722 19.1025 12.5461 18.7917 11.9993 18.7917C11.4526 18.7917 10.9265 19.1026 9.87427 19.7244C8.08025 20.7845 6.94977 21.3578 6.45797 21.4824C6.40334 21.4962 6.34784 21.5 6.29148 21.5C5.70788 21.5 5.24716 21.0024 5.30793 20.4219C5.44314 19.1306 5.6265 17.9433 5.80612 16.9469C6.01661 15.7792 6.12186 15.1954 5.97471 14.7261C5.82756 14.2569 5.395 13.8249 4.52987 12.961C3.65132 12.0836 2.93633 11.2777 2.23944 10.5113C2.08729 10.344 2.00244 10.1262 2.00244 9.9001C2.00244 9.50036 2.265 9.15017 2.65328 9.05516C3.31945 8.89214 4.4796 8.63736 6.05284 8.40149C7.18801 8.2313 7.75559 8.14621 8.14498 7.86958C8.53437 7.59295 8.80577 7.07698 9.34859 6.04505C10.0521 4.70768 10.7445 3.57044 11.2026 2.90495C11.3825 2.64364 11.6827 2.5 11.9999 2.5C12.3171 2.5 12.6173 2.64364 12.7972 2.90494Z"

// Each star sits in a square as tall as the row. The margin brings the first one back in line with the label.
const SIZES = {
  sm: { item: "size-9", star: "size-5", row: "-ms-2" },
  default: { item: "size-11", star: "size-7", row: "-ms-2" },
  lg: { item: "size-14", star: "size-9", row: "-ms-2.5" },
}

/** One star: an outline, and a light one over it that draws itself on, then fills. */
function Star({ index, fill, className }: { index: number; fill: number; className: string }) {
  const on = fill > 0
  // While it goes out, it keeps the part it had.
  const [part, setPart] = useState(fill || 1)
  if (on && part !== fill) setPart(fill)
  return (
    <span className={cn("pointer-events-none relative block", className)}>
      <svg {...SVG} className="absolute inset-0 size-full stroke-(--field-border)">
        <path d={STAR} />
      </svg>
      <svg
        {...SVG}
        style={{ "--rest": `${Math.round((1 - part) * 1000) / 10}%`, "--star": index - 1 } as CSSProperties}
        className={cn(
          "absolute inset-0 size-full fill-primary stroke-primary [clip-path:inset(0_var(--rest)_0_0)] [stroke-dasharray:1] rtl:[clip-path:inset(0_0_0_var(--rest))]",
          "transition-[stroke-dashoffset,fill-opacity,opacity] duration-300",
          EASE,
          on
            ? // Pointing at a score only draws it. Picking it fills the stars, one after the other.
              "[fill-opacity:1] [stroke-dashoffset:0] [transition-delay:calc(var(--star)*40ms)] group-data-preview/rating:[fill-opacity:0.2] group-data-preview/rating:[transition-delay:0ms]"
            : "opacity-0 [fill-opacity:0] [stroke-dashoffset:1]",
        )}
      >
        <path d={STAR} pathLength={1} />
      </svg>
    </span>
  )
}

export type RatingProps = Omit<ComponentProps<typeof SdkRating>, "className" | "style" | "render" | "children"> & {
  /** Names the rating. Without one, give it an aria-label. */
  label?: ReactNode
  /** A line under the stars. */
  description?: ReactNode
  /** Your own error, like one from the server: the rating shows as invalid while it's set. */
  error?: ReactNode
  /** How tall the row is: 36, 44 or 56px. With readOnly, it's only the stars. */
  size?: keyof typeof SIZES
  className?: string
}

/** Stars that draw themselves as you point, and fill when you pick. */
export function Rating({ label, description, error, size = "default", className, disabled, readOnly, ...rest }: RatingProps) {
  const { item, star, row } = SIZES[size]
  const stars = (
    <SdkRating
      {...rest}
      disabled={disabled}
      readOnly={readOnly}
      className={cn("group/rating flex w-fit", readOnly ? "gap-1" : row)}
      render={(props, { value, highlighted }) => (
        <div {...props} data-preview={highlighted !== null && highlighted !== value ? "" : undefined} />
      )}
    >
      <RatingItem
        className={cn(
          "grid shrink-0 place-items-center rounded-lg transition-[scale] duration-200 has-[:focus-visible]:outline-hidden has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
          EASE,
          !readOnly && [
            item,
            "active:not-data-[disabled]:scale-95 [&_[role=radio]]:z-1 [&_[role=radio]]:cursor-pointer [&_[role=radio]]:touch-manipulation [&_[role=radio]]:outline-none",
            "data-[disabled]:[&_[role=radio]]:cursor-not-allowed",
          ],
        )}
      >
        {({ index, fill }) => <Star index={index} fill={fill} className={star} />}
      </RatingItem>
    </SdkRating>
  )

  // It's an image that says its own score. In a Field, the label would take that name's place.
  if (readOnly) {
    return (
      <div className={cn("flex flex-col gap-2", disabled && "opacity-50", className)}>
        {label && <p className={NAME}>{label}</p>}
        {stars}
        {description && <p className={cn(MESSAGE, "text-muted-foreground")}>{description}</p>}
      </div>
    )
  }

  return (
    <Field disabled={disabled} invalid={error ? true : undefined} className={cn("relative flex flex-col gap-1 data-[disabled]:opacity-50", className)}>
      {label && <FieldLabel className={NAME}>{label}</FieldLabel>}
      {stars}
      {description && <FieldDescription className={cn(MESSAGE, "text-muted-foreground")}>{description}</FieldDescription>}
      {error ? (
        <div aria-live="polite">
          <FieldError match className={cn(MESSAGE, "text-destructive")}>{error}</FieldError>
        </div>
      ) : (
        <FieldError className={cn(MESSAGE, "text-destructive")} />
      )}
    </Field>
  )
}
