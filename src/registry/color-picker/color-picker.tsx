"use client"

import {
  ColorPicker as SdkColorPicker,
  ColorPickerArea,
  ColorPickerAreaCanvas,
  ColorPickerAreaThumb,
  ColorPickerEyeDropper,
  ColorPickerInput,
  ColorPickerSlider,
  ColorPickerSliderThumb,
  ColorPickerSwatch,
  ColorPickerSwatches,
  ColorPickerSwatchItem,
} from "@ui-sdk/react/color-picker"
import { Input as SdkInput } from "@ui-sdk/react/input"
import { useId, useState, type ComponentProps, type FocusEvent, type KeyboardEvent, type PointerEvent, type ReactNode } from "react"
import { Button } from "@/components/ily2a/button"
import { FIELD_CONTROL, FloatingField, InputButton, type FieldShared } from "@/components/ily2a/input"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ily2a/popover"
import { cn } from "@/lib/utils"

type SdkProps = ComponentProps<typeof SdkColorPicker>

const EASE = "duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"
// The ring stays visible on any colour: a light line, with a thin dark one on both sides.
const THUMB = "absolute border-3 border-(--on-scrim) shadow-[0_0_0_1px_color-mix(in_oklab,var(--scrim)_40%,transparent),inset_0_0_0_1px_color-mix(in_oklab,var(--scrim)_40%,transparent)] outline-none"
// UI SDK focuses the thumb from code, so the browser shows it as keyboard focus after a drag too. This tells them apart.
const PRESSED = {
  onPointerDown: (event: PointerEvent<HTMLElement>) => void (event.currentTarget.dataset.pressed = ""),
  onKeyDown: (event: KeyboardEvent<HTMLElement>) => void delete event.currentTarget.dataset.pressed,
  onBlur: (event: FocusEvent<HTMLElement>) => void delete event.currentTarget.dataset.pressed,
}
// Every hue at full strength. UI SDK draws the rail in the colour's own strength, so on black it's all black.
const HUES = {
  even: "bg-[linear-gradient(to_right,red,yellow,lime,cyan,blue,magenta,red)] rtl:bg-[linear-gradient(to_left,red,yellow,lime,cyan,blue,magenta,red)]",
  // The same hues, where OKLCH puts them.
  oklch: "bg-[linear-gradient(to_right,deeppink,red_8%,orange_20%,yellow_30%,lime_40%,cyan_54%,blue_73%,magenta_91%,deeppink)] rtl:bg-[linear-gradient(to_left,deeppink,red_8%,orange_20%,yellow_30%,lime_40%,cyan_54%,blue_73%,magenta_91%,deeppink)]",
}
// Shows through a see-through colour.
const CHECKS = "bg-[repeating-conic-gradient(var(--checkerboard)_0_25%,var(--field)_0_50%)] bg-size-[8px_8px]"

type Surface = {
  /** The colours the area moves through. oklch looks even to the eye, and its edge is a curve. */
  space?: "hsv" | "hsl" | "oklch"
  /** Adds a slider for how see-through the colour is. */
  alpha?: boolean
  /** Colours to pick in one press. Give one a label to name it yourself. */
  presets?: (string | { label: string; value: string })[]
  /** The names of its parts. Leave them out for English. */
  areaLabel?: string
  hueLabel?: string
  alphaLabel?: string
  dropperLabel?: string
  presetsLabel?: string
}

type Shared = Omit<SdkProps, "className" | "style" | "render" | "children" | "space" | "aria-label" | "aria-labelledby"> & Surface

const named = (label?: string) => (label ? { "aria-label": label } : {})

/** A rail of colours. Its ring stretches round its number while it's held, like the Slider's thumb. */
function Rail({ channel, label, fill }: { channel: "hue" | "alpha"; label?: string; fill: string }) {
  return (
    // The rail is wider than the part that counts, so the ring stays inside it at both ends.
    <ColorPickerSlider channel={channel} {...PRESSED} className="group/rail mx-2.5 flex h-6 cursor-pointer items-center data-[disabled]:cursor-not-allowed pointer-coarse:h-11">
      <span aria-hidden="true" className={cn("absolute -inset-x-2.5 h-3 overflow-hidden rounded-full forced-color-adjust-none", channel === "alpha" && CHECKS)}>
        <span className={cn("block size-full", fill)} />
      </span>
      <ColorPickerSliderThumb
        {...named(label)}
        className={cn(
          THUMB,
          "grid h-5 w-max min-w-5 -translate-x-1/2 grid-cols-[0fr] items-center justify-center rounded-full rtl:translate-x-1/2",
          // Let go, or moved by a preset, it glides. Held, it stays under the pointer.
          "transition-[left,right,grid-template-columns,height,padding,background-color] group-active/rail:transition-[grid-template-columns,height,padding,background-color]",
          "group-active/rail:not-data-[disabled]:h-7 group-active/rail:not-data-[disabled]:grid-cols-[1fr] group-active/rail:not-data-[disabled]:bg-(--on-scrim) group-active/rail:not-data-[disabled]:px-1.5",
          "group-not-data-pressed/rail:focus-visible:h-7 group-not-data-pressed/rail:focus-visible:grid-cols-[1fr] group-not-data-pressed/rail:focus-visible:bg-(--on-scrim) group-not-data-pressed/rail:focus-visible:px-1.5",
          "group-not-data-pressed/rail:focus-visible:outline-hidden group-not-data-pressed/rail:focus-visible:ring-2 group-not-data-pressed/rail:focus-visible:ring-ring group-not-data-pressed/rail:focus-visible:ring-offset-2 group-not-data-pressed/rail:focus-visible:ring-offset-background",
          EASE,
        )}
      >
        {({ channelValue }) => (
          <span aria-hidden="true" className="min-w-0 overflow-hidden text-xs leading-none font-bold whitespace-nowrap text-(--scrim) tabular-nums select-none">
            {Math.round(channelValue)}
            {channel === "hue" ? "°" : "%"}
          </span>
        )}
      </ColorPickerSliderThumb>
    </ColorPickerSlider>
  )
}

function Controls({ space = "hsv", alpha, areaLabel, hueLabel, alphaLabel, dropperLabel = "Pick from the screen" }: Surface) {
  return (
    <>
      <ColorPickerArea
        {...PRESSED}
        className={cn(
          "group/area h-44 w-full shrink-0 cursor-crosshair rounded-lg bg-(--field) outline-1 -outline-offset-1 outline-(--glass-border) forced-color-adjust-none data-[disabled]:cursor-not-allowed",
          space !== "oklch" && "[background:var(--color-area-background)]",
        )}
      >
        {space === "oklch" && <ColorPickerAreaCanvas className="rounded-[inherit]" />}
        <ColorPickerAreaThumb
          {...named(areaLabel)}
          className={cn(
            THUMB,
            // A drop of the colour. Held, it swells and glows.
            "size-5 -translate-1/2 rounded-full bg-(--color-picker-color) rtl:translate-x-1/2",
            "transition-[left,right,top,bottom,width,height,box-shadow] group-active/area:transition-[width,height,box-shadow]",
            "group-active/area:not-data-[disabled]:size-8 group-active/area:not-data-[disabled]:shadow-[0_0_0_1px_color-mix(in_oklab,var(--scrim)_40%,transparent),inset_0_0_0_1px_color-mix(in_oklab,var(--scrim)_40%,transparent),0_0_32px_var(--color-picker-color)]",
            "group-not-data-pressed/area:focus-visible:outline-hidden group-not-data-pressed/area:focus-visible:ring-2 group-not-data-pressed/area:focus-visible:ring-ring group-not-data-pressed/area:focus-visible:ring-offset-2 group-not-data-pressed/area:focus-visible:ring-offset-background",
            EASE,
          )}
        />
      </ColorPickerArea>
      <div className="flex items-center gap-3">
        {/* Only some browsers can read the screen. */}
        <ColorPickerEyeDropper aria-label={dropperLabel} className="shrink-0 data-unsupported:hidden" render={<Button variant="glass" size="icon" />}>
          {/* Hugeicons color-picker. */}
          <svg aria-hidden="true" viewBox="0 0 24 24" width={20} height={20} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
            <path d="M13.435 7L7.15915 13.2759M7.15915 13.2759L4.82728 15.6077C3.92569 16.5093 3.47489 16.9601 3.23745 17.5334C3 18.1066 3 18.7441 3 20.0192V21H3.98082C5.25586 21 5.89338 21 6.46663 20.7626C7.03988 20.5251 7.49068 20.0743 8.39227 19.1727L14.2891 13.2759M7.15915 13.2759H14.2891M14.2891 13.2759L17 10.565" />
            <path d="M19.2087 8.38869L20.82 10M19.2087 8.38869L20.0705 7.52682C20.363 7.23431 20.5093 7.08805 20.611 6.94529C21.1297 6.21676 21.1297 5.23953 20.611 4.511C20.5093 4.36824 20.363 4.22198 20.0705 3.92947C19.778 3.63697 19.6318 3.4907 19.489 3.38905C18.7605 2.87032 17.7832 2.87032 17.0547 3.38905C16.912 3.4907 16.7657 3.63695 16.4732 3.92947L15.6113 4.79133M19.2087 8.38869L15.6113 4.79133M14 3.18002L15.6113 4.79133" />
          </svg>
        </ColorPickerEyeDropper>
        <div className="min-w-0 flex-1">
          <Rail channel="hue" label={hueLabel} fill={space === "oklch" ? HUES.oklch : HUES.even} />
          {alpha && <Rail channel="alpha" label={alphaLabel} fill="[background:var(--color-slider-background)]" />}
        </div>
      </div>
    </>
  )
}

function Presets({ presets, presetsLabel = "Presets" }: Surface) {
  if (!presets?.length) return null
  return (
    <ColorPickerSwatches aria-label={presetsLabel} className="-mx-1 flex flex-wrap">
      {presets.map((preset) => {
        const { label, value } = typeof preset === "string" ? { label: undefined, value: preset } : preset
        return (
          <ColorPickerSwatchItem
            key={value}
            value={value}
            {...named(label)}
            className="group/preset relative grid size-9 cursor-pointer place-items-center rounded-full outline-none focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring data-[disabled]:cursor-not-allowed pointer-coarse:size-11"
          >
            {/* Picked, the dot draws in and a ring opens around it. */}
            <span className={cn("absolute size-7 scale-75 rounded-full border-2 border-foreground opacity-0 transition-[scale,opacity] group-data-[selected]/preset:scale-100 group-data-[selected]/preset:opacity-100", EASE)} />
            <span className={cn("size-7 overflow-hidden rounded-full forced-color-adjust-none transition-[scale] group-active/preset:scale-95 group-data-[selected]/preset:scale-65", CHECKS, EASE)}>
              <span className="block size-full rounded-full border border-(--glass-border) bg-(--color-picker-color) bg-clip-border" />
            </span>
          </ColorPickerSwatchItem>
        )
      })}
    </ColorPickerSwatches>
  )
}

function Swatch(props: ComponentProps<typeof ColorPickerSwatch>) {
  return (
    <ColorPickerSwatch {...props} className={cn("size-6 overflow-hidden rounded-sm forced-color-adjust-none", CHECKS)}>
      <span className={cn("block size-full rounded-[inherit] border border-(--glass-border) bg-(--color-picker-color) transition-[background-color]", EASE)} />
    </ColorPickerSwatch>
  )
}

/** The floating field, with the colour written in it. It reads any CSS colour. */
function TextField({ end, ...field }: FieldShared & { end: ReactNode; disabled?: boolean; active?: boolean; boxRef?: (box: HTMLElement | null) => void }) {
  const { boxRef, ...rest } = field
  return (
    <FloatingField
      {...rest}
      filled
      box={(box, decoration) => (
        <div {...box}>
          <div ref={boxRef}>
            <ColorPickerInput className={cn(FIELD_CONTROL, "pr-12 text-ellipsis tabular-nums")} render={<SdkInput />} />
          </div>
          <div className="absolute inset-y-0 right-3 flex items-center">{end}</div>
          {decoration}
        </div>
      )}
    />
  )
}

/** Without the alpha slider, a typed colour you can see through is turned down, like text that isn't a colour. */
function solid(alpha: boolean | undefined, onValueChange: SdkProps["onValueChange"]): SdkProps["onValueChange"] {
  return (value, details) => {
    if (!alpha && details.reason === "input-commit" && details.color.alpha < 1) return details.cancel()
    onValueChange?.(value, details)
  }
}

export type ColorPickerProps = Shared & {
  /** What screen readers call it, like "Brand color". */
  label: string
  /** The label of the field under it. */
  inputLabel?: ReactNode
  className?: string
}

/** An area to drag in, its hue, and a field that reads any CSS colour. */
export function ColorPicker({
  label,
  inputLabel = "Color",
  space,
  alpha,
  presets,
  areaLabel,
  hueLabel,
  alphaLabel,
  dropperLabel,
  presetsLabel,
  onValueChange,
  className,
  ...rest
}: ColorPickerProps) {
  return (
    <SdkColorPicker {...rest} aria-label={label} space={space} onValueChange={solid(alpha, onValueChange)} className={cn("flex w-full flex-col gap-4 data-[disabled]:opacity-50", className)}>
      <Controls {...{ space, alpha, areaLabel, hueLabel, alphaLabel, dropperLabel }} />
      {/* The whole picker already fades when it's disabled. */}
      <TextField label={inputLabel} disabled={rest.disabled} className="data-[disabled]:opacity-100" end={<Swatch />} />
      <Presets presets={presets} presetsLabel={presetsLabel} />
    </SdkColorPicker>
  )
}

export type ColorFieldProps = Shared &
  FieldShared & {
    /** Names the swatch's button, and the panel it opens. */
    buttonLabel?: string
  }

/** A field to type a colour in, with a swatch that opens the picker. */
export function ColorField({
  label,
  description,
  error,
  buttonLabel = "Choose a color",
  space,
  alpha,
  presets,
  areaLabel,
  hueLabel,
  alphaLabel,
  dropperLabel,
  presetsLabel,
  onValueChange,
  className,
  ...rest
}: ColorFieldProps) {
  const id = useId()
  const [open, setOpen] = useState(false)
  const [box, setBox] = useState<HTMLElement | null>(null)
  return (
    <SdkColorPicker {...rest} aria-labelledby={id} space={space} onValueChange={solid(alpha, onValueChange)} className={cn("w-full", className)}>
      <Popover open={open} onOpenChange={setOpen}>
        <TextField
          label={<span id={id}>{label}</span>}
          description={description}
          error={error}
          disabled={rest.disabled}
          active={open}
          boxRef={setBox}
          end={
            <PopoverTrigger aria-label={buttonLabel} disabled={rest.disabled} render={<InputButton className="m-0 p-0" />}>
              <Swatch aria-hidden="true" />
            </PopoverTrigger>
          }
        />
        <PopoverContent anchor={box} align="end" sideOffset={6} aria-label={buttonLabel}>
          <Controls {...{ space, alpha, areaLabel, hueLabel, alphaLabel, dropperLabel }} />
          <Presets presets={presets} presetsLabel={presetsLabel} />
        </PopoverContent>
      </Popover>
    </SdkColorPicker>
  )
}
