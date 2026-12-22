"use client"

import {
  ImageCropper as SdkImageCropper,
  ImageCropperFlip,
  ImageCropperGrid,
  ImageCropperHandle,
  ImageCropperImage,
  ImageCropperRotate,
  ImageCropperSelection,
  ImageCropperViewport,
  ImageCropperZoom,
  type ImageCrop,
} from "@ui-sdk/react/image-cropper"
import { animate, motion, useMotionValue, useReducedMotion } from "motion/react"
import { useLayoutEffect, useRef, type ComponentProps, type CSSProperties, type ReactNode } from "react"
import { Button } from "@/components/ily2a/button"
import { Spinner, useShowSpinner } from "@/components/ily2a/spinner"
import { cn } from "@/lib/utils"

const EASE = "duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"
const TURN = { type: "spring", stiffness: 260, damping: 26 } as const
const FLIP = { duration: 0.3, ease: [0.23, 1, 0.32, 1] } as const
const ICON = { "aria-hidden": true, viewBox: "0 0 24 24", width: 20, height: 20, fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" } as const

// A 44px target centred on its edge or corner, and the mark inside it.
const MARK = "absolute border-(--on-scrim)"
const BAR = "absolute rounded-full bg-(--on-scrim)"
const EDGES = {
  n: `${BAR} top-1/2 left-1/2 h-0.75 w-5 -translate-1/2`,
  e: `${BAR} top-1/2 left-1/2 h-5 w-0.75 -translate-1/2`,
  s: `${BAR} top-1/2 left-1/2 h-0.75 w-5 -translate-1/2`,
  w: `${BAR} top-1/2 left-1/2 h-5 w-0.75 -translate-1/2`,
}
const CORNERS = {
  nw: `${MARK} top-5 left-5 size-5 origin-top-left rounded-tl-sm border-t-3 border-l-3`,
  ne: `${MARK} top-5 right-5 size-5 origin-top-right rounded-tr-sm border-t-3 border-r-3`,
  se: `${MARK} right-5 bottom-5 size-5 origin-bottom-right rounded-br-sm border-r-3 border-b-3`,
  sw: `${MARK} bottom-5 left-5 size-5 origin-bottom-left rounded-bl-sm border-b-3 border-l-3`,
}
// Thirds: each line grows from its middle while you drag.
const LINES = ["left-1/3 inset-y-0 w-px scale-y-0", "left-2/3 inset-y-0 w-px scale-y-0", "top-1/3 inset-x-0 h-px scale-x-0", "top-2/3 inset-x-0 h-px scale-x-0"]

/** UI SDK puts the image in its new place at once. This starts it from the old one, so it's seen to turn. */
function Turning({ crop, children }: { crop: Required<ImageCrop> | null; children: ReactNode }) {
  const reduced = useReducedMotion()
  const root = useRef<HTMLDivElement>(null)
  const last = useRef<{ crop: Required<ImageCrop>; width: number } | null>(null)
  const rotate = useMotionValue(0)
  const scale = useMotionValue(1)
  const scaleX = useMotionValue(1)
  const scaleY = useMotionValue(1)

  useLayoutEffect(() => {
    const width = root.current?.querySelector("img")?.offsetWidth ?? 0
    const before = last.current
    last.current = crop && { crop, width }
    if (!crop || !before || reduced) return
    const turned = (crop.rotation - before.crop.rotation + 360) % 360
    if (turned) {
      // Pressed again halfway, it goes on from where it is.
      rotate.jump(rotate.get() + (turned === 270 ? 90 : -turned))
      animate(rotate, 0, TURN)
      if (width && before.width) {
        scale.jump((scale.get() * before.width) / width)
        animate(scale, 1, TURN)
      }
      return
    }
    if (crop.flipX !== before.crop.flipX) {
      scaleX.jump(-scaleX.get())
      animate(scaleX, 1, FLIP)
    }
    if (crop.flipY !== before.crop.flipY) {
      scaleY.jump(-scaleY.get())
      animate(scaleY, 1, FLIP)
    }
  }, [crop, reduced, rotate, scale, scaleX, scaleY])

  return (
    <motion.div ref={root} className="absolute inset-0" style={{ rotate, scale, scaleX, scaleY }}>
      {children}
    </motion.div>
  )
}

/** A spinner once the photo has taken a moment to load. Until it has stayed long enough to be seen, the field's colour holds the photo back, then fades to show it. */
function Loading({ loading }: { loading: boolean }) {
  const shown = useShowSpinner(loading)
  return (
    <span aria-hidden="true" className={cn("absolute inset-0 grid place-items-center bg-(--field)", !shown && "pointer-events-none opacity-0 transition-opacity duration-300 motion-reduce:transition-none")}>
      {shown && <Spinner className="size-6" />}
    </span>
  )
}

/** The zoom: the browser's own range input, with the Slider's track and thumb drawn under it. */
function Zoom({ zoom, max, label }: { zoom: number; max: number; label: string }) {
  const part = max > 1 ? Math.min(1, (zoom - 1) / (max - 1)) : 0
  return (
    <div style={{ "--part": part } as CSSProperties} className="group/zoom relative flex h-11 min-w-0 flex-1 items-center has-disabled:opacity-50">
      <ImageCropperZoom aria-label={label} className="absolute inset-0 z-1 size-full cursor-pointer opacity-0 disabled:cursor-not-allowed" />
      <div aria-hidden="true" className="h-1.5 w-full overflow-hidden rounded-full bg-(--slider-track)">
        <div className="h-full w-[calc(var(--part)*(100%-(--spacing(5)))+(--spacing(2.5)))] rounded-full bg-primary" />
      </div>
      <span
        aria-hidden="true"
        className={cn(
          "absolute left-[calc(var(--part)*(100%-(--spacing(5)))+(--spacing(2.5)))] grid h-5 w-max min-w-5 -translate-x-1/2 grid-cols-[0fr] items-center justify-center rounded-full bg-primary text-primary-foreground shadow-[0_1px_4px_var(--shadow-deep)] transition-[grid-template-columns,height,padding]",
          "group-has-[:active]/zoom:h-7 group-has-[:active]/zoom:grid-cols-[1fr] group-has-[:active]/zoom:px-2.5 group-has-focus-visible/zoom:h-7 group-has-focus-visible/zoom:grid-cols-[1fr] group-has-focus-visible/zoom:px-2.5",
          "group-has-focus-visible/zoom:outline-hidden group-has-focus-visible/zoom:ring-2 group-has-focus-visible/zoom:ring-ring group-has-focus-visible/zoom:ring-offset-2 group-has-focus-visible/zoom:ring-offset-background",
          EASE,
        )}
      >
        <span className="min-w-0 overflow-hidden text-xs leading-none font-bold whitespace-nowrap tabular-nums">{Math.round(zoom * 100)}%</span>
      </span>
    </div>
  )
}

export type ImageCropperProps = Omit<ComponentProps<typeof SdkImageCropper>, "className" | "style" | "render" | "children" | "aria-label"> & {
  /** What screen readers call it, like "Cover photo". */
  label: string
  /** What's in the image. */
  alt: string
  /** The handles' names. Leave it out for English. */
  handleLabels?: Partial<Record<keyof typeof EDGES | keyof typeof CORNERS, string>>
  cropLabel?: string
  zoomLabel?: string
  turnLabel?: string
  flipLabel?: string
  /** Stands in for an image that didn't load. */
  errorLabel?: ReactNode
  className?: string
}

/** A photo, and the part of it to keep. A circle holds still, and the photo moves under it. */
export function ImageCropper({
  label,
  alt,
  shape = "rectangle",
  mode = shape === "circle" ? "frame" : "box",
  aspectRatio = shape === "circle" ? 1 : undefined,
  maxZoom = mode === "frame" ? 4 : undefined,
  handleLabels,
  cropLabel = "Crop",
  zoomLabel = "Zoom",
  turnLabel = "Turn",
  flipLabel = "Flip",
  errorLabel = "The image didn't load.",
  className,
  ...rest
}: ImageCropperProps) {
  const frame = mode === "frame"
  const handles = { ...(aspectRatio ? undefined : EDGES), ...CORNERS }

  const image = <ImageCropperImage alt={alt} className="transition-opacity duration-300 motion-reduce:transition-none data-error:hidden data-loading:opacity-0" />
  const selection = (
    <ImageCropperSelection
      aria-label={cropLabel}
      className={cn(
        // The shadow is the dimmed photo around the crop.
        "shadow-[0_0_0_100vmax_var(--scrim)] outline-1 outline-(--on-scrim) transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0",
        "focus-visible:outline-2 focus-visible:outline-ring",
        shape === "circle" && "rounded-full",
      )}
    >
      <ImageCropperGrid className="group/grid overflow-clip rounded-[inherit]">
        {LINES.map((line) => (
          <span key={line} className={cn("absolute bg-(--on-scrim) opacity-50 transition-[scale] group-data-dragging/grid:scale-100", line, EASE)} />
        ))}
      </ImageCropperGrid>
    </ImageCropperSelection>
  )

  return (
    <SdkImageCropper {...rest} aria-label={label} shape={shape} mode={mode} aspectRatio={aspectRatio} maxZoom={maxZoom} className={cn("flex w-full flex-col gap-2", className)}>
      {({ zoom, loading, error, disabled }) => (
        <>
          <ImageCropperViewport className={cn("aspect-4/3 w-full rounded-xl border border-(--glass-border) bg-(--field) p-6", disabled && "opacity-50")}>
            {({ crop }) => (
              <>
                {/* A frame stays put while the photo turns under it. A box turns with its photo. */}
                <Turning crop={crop}>
                  {image}
                  {!frame && selection}
                  {!frame &&
                    Object.entries(handles).map(([position, mark]) => (
                      <ImageCropperHandle
                        key={position}
                        position={position as keyof typeof handles}
                        {...(handleLabels?.[position as keyof typeof handles] && { "aria-label": handleLabels[position as keyof typeof handles] })}
                        className="group/handle size-11 -translate-1/2 outline-none"
                      >
                        <span aria-hidden="true" className={cn(mark, "transition-[scale] group-focus-visible/handle:outline-hidden group-focus-visible/handle:ring-2 group-focus-visible/handle:ring-ring group-focus-visible/handle:ring-offset-2 group-focus-visible/handle:ring-offset-background group-data-dragging/handle:scale-125", EASE)} />
                      </ImageCropperHandle>
                    ))}
                </Turning>
                {frame && selection}
                <Loading loading={loading} />
              </>
            )}
          </ImageCropperViewport>
          <p role="status" className="text-xs leading-normal text-destructive empty:hidden">{error ? errorLabel : null}</p>
          <div className="flex items-center justify-center gap-1">
            {frame && <Zoom zoom={zoom} max={maxZoom ?? 10} label={zoomLabel} />}
            <ImageCropperRotate aria-label={turnLabel} render={<Button variant="ghost" size="icon" className={frame ? "ms-3" : undefined} />}>
              {/* Hugeicons rotate-cw. */}
              <svg {...ICON}>
                <path d="M19.9913 2V5.13219C19.9913 5.42605 19.6241 5.55908 19.436 5.33333C17.6059 3.2875 14.9463 2 11.9862 2C6.46617 2 1.99132 6.47715 1.99132 12C1.99132 15.9582 4.28984 19.3793 7.6243 21" />
                <path d="M12.2583 22.0003C11.7914 22.0003 11.332 21.9691 10.8819 21.9086M21.7277 8.66699C21.8401 9.06418 21.9283 9.4656 21.9931 9.86925M21.9585 13.5383C21.8882 13.9384 21.7966 14.3345 21.6845 14.7247M20.1601 17.9966C19.9218 18.35 19.6635 18.6902 19.386 19.0149M16.5645 21.361C16.2108 21.5634 15.8426 21.7466 15.4608 21.9086" />
              </svg>
            </ImageCropperRotate>
            <ImageCropperFlip aria-label={flipLabel} render={<Button variant="ghost" size="icon" />}>
              {/* Hugeicons image-flip-horizontal. */}
              <svg {...ICON}>
                <path d="M3.33488 14.4677L5.40887 10.5448C7.45793 6.66909 8.48246 4.73124 9.49221 5.03243C10.502 5.33363 10.502 7.57709 10.502 12.064V15.9869C10.502 17.4082 10.502 18.1189 10.1018 18.5604C9.70157 19.002 9.05748 19.002 7.76929 19.002H5.6953C3.58215 19.002 2.52557 19.002 2.13166 18.2453C1.73775 17.4886 2.27012 16.4816 3.33488 14.4677Z" />
                <path d="M20.6671 14.4677L18.5931 10.5448C16.544 6.66909 15.5195 4.73124 14.5097 5.03243C13.5 5.33363 13.5 7.57709 13.5 12.064L13.5 15.9869C13.5 17.4082 13.5 18.1189 13.9002 18.5604C14.3004 19.002 14.9445 19.002 16.2327 19.002L18.3067 19.002C20.4198 19.002 21.4764 19.002 21.8703 18.2453C22.2642 17.4886 21.7318 16.4816 20.6671 14.4677Z" />
              </svg>
            </ImageCropperFlip>
          </div>
        </>
      )}
    </SdkImageCropper>
  )
}
