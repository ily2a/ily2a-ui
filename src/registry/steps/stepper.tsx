"use client"

import {
  Stepper as SdkStepper,
  StepperDescription,
  StepperIndicator,
  StepperItem as SdkStepperItem,
  StepperList as SdkStepperList,
  StepperNext as SdkStepperNext,
  StepperPanel as SdkStepperPanel,
  StepperPrevious as SdkStepperPrevious,
  StepperTitle,
  StepperTrigger,
} from "@ui-sdk/react/stepper"
import { Children, createContext, isValidElement, useContext, useSyncExternalStore, type ComponentProps, type ReactNode } from "react"
import { Button, type ButtonProps } from "@/components/ily2a/button"
import { cn } from "@/lib/utils"
import { STEP_BODY, STEP_ITEM, STEP_LIST, STEP_MARK, STEP_TITLE, StepLine, StepNumber } from "./steps"

// Moves the stepper from your own buttons, like one that finishes on the last step.
export { createStepperController } from "@ui-sdk/react/stepper"

// A step ahead you can reach brightens under the pointer, as a tab does.
const HOVER = "[@media(any-hover:hover)_and_(any-pointer:fine)]:group-hover/step:group-data-[upcoming]/step:group-not-data-[disabled]/step:text-foreground"
const FRAME = "@container/stepper w-full"
const GRID = cn(
  "grid gap-6",
  // Down the side once there's room, with the panel and its buttons beside them.
  "data-[orientation=vertical]:@lg/stepper:grid-cols-[minmax(0,14rem)_minmax(0,1fr)] data-[orientation=vertical]:@lg/stepper:grid-rows-[auto_auto_1fr] data-[orientation=vertical]:@lg/stepper:gap-x-10",
)
const LIST = "data-[orientation=vertical]:@lg/stepper:col-start-1 data-[orientation=vertical]:@lg/stepper:row-[1/-1]"
const TRIGGER = cn(
  "grid size-8 place-items-center rounded-full after:absolute after:inset-0 data-[disabled]:cursor-not-allowed",
  "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-hidden",
)
const PANEL = "min-w-0 rounded-lg focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden"

// UI SDK's Stepper (0.1.0-beta.26) doesn't always know its steps yet when the browser hydrates the server's
// HTML, so the page doesn't match and React draws it again. Until it does, the server and the hydrating
// browser render this stand-in, which looks the same, and UI SDK's takes over right after, before the first paint.
const noop = () => () => {}
const useHydrated = () => useSyncExternalStore(noop, () => true, () => false)

// value: the current step's, or null for the first. values: the steps', when the list sits right inside the Stepper.
type StandIn = { value: string | null; values: string[]; orientation: "horizontal" | "vertical" }
const StandInContext = createContext<StandIn | null>(null)
// Where each step stands, from the list it's in.
const StandInStep = createContext({ index: -1, current: 0 })

// The steps' values, in order, from the elements given.
function valuesOf(children: ReactNode) {
  return Children.toArray(children).flatMap((item) => (isValidElement<{ value?: unknown }>(item) && typeof item.props.value === "string" ? [item.props.value] : []))
}

function listValues(children: ReactNode) {
  const list = Children.toArray(children).find((child) => isValidElement(child) && child.type === StepperList)
  return isValidElement<{ children?: ReactNode }>(list) ? valuesOf(list.props.children) : []
}

// The current step's place among the stepper's, 0 when it's the first or not known.
const currentIndex = (standIn: StandIn, values = standIn.values) => (standIn.value == null ? 0 : Math.max(0, values.indexOf(standIn.value)))

export type StepperProps = Omit<ComponentProps<typeof SdkStepper>, "className"> & { className?: string }

/** Steps you move between, each a button, with the current one's panel under them, or beside them when they run down. */
export function Stepper({ className, ...props }: StepperProps) {
  const hydrated = useHydrated()
  if (!hydrated) {
    const orientation = props.orientation ?? "horizontal"
    const value = (props.value !== undefined ? props.value : props.defaultValue) ?? null
    return (
      <div data-slot="stepper-frame" className={cn(FRAME, className)}>
        <div role="group" aria-label={props["aria-label"]} data-slot="stepper" data-orientation={orientation} className={GRID}>
          <StandInContext value={{ value, values: listValues(props.children as ReactNode), orientation }}>{props.children as ReactNode}</StandInContext>
        </div>
      </div>
    )
  }
  return (
    <div data-slot="stepper-frame" className={cn(FRAME, className)}>
      <SdkStepper {...props} className={GRID} />
    </div>
  )
}

export type StepperListProps = Omit<ComponentProps<typeof SdkStepperList>, "className"> & { className?: string }

export function StepperList({ className, ...props }: StepperListProps) {
  const standIn = useContext(StandInContext)
  if (standIn) {
    const current = currentIndex(standIn, valuesOf(props.children as ReactNode))
    return (
      <ol role="list" data-slot="stepper-list" data-orientation={standIn.orientation} className={cn(STEP_LIST, LIST, className)}>
        {Children.map(props.children as ReactNode, (child, index) => (
          <StandInStep value={{ index, current }}>{child}</StandInStep>
        ))}
      </ol>
    )
  }
  return <SdkStepperList {...props} className={cn(STEP_LIST, LIST, className)} />
}

export type StepperItemProps = Omit<ComponentProps<typeof SdkStepperItem>, "className" | "children" | "title"> & {
  title: ReactNode
  description?: ReactNode
  /** What screen readers hear before a done step's title. */
  completeLabel?: string
  className?: string
}

/** One step: its number is the button, and a press anywhere on the step reaches it. */
export function StepperItem({ title, description, completeLabel = "Done", className, ...props }: StepperItemProps) {
  const standIn = useContext(StandInContext)
  const { index, current } = useContext(StandInStep)
  const body = (
    <div className={STEP_BODY}>
      <StepperTitle className={cn(STEP_TITLE, HOVER)}>
        {/* Read only once the step is done: the CSS takes it out of the page before. */}
        <span className="sr-only hidden group-data-[complete]/step:inline">{completeLabel}: </span>
        {title}
      </StepperTitle>
      {description && <StepperDescription className="text-sm leading-normal text-muted-foreground">{description}</StepperDescription>}
    </div>
  )
  if (standIn) {
    const status = index === current ? "current" : index >= 0 && (index < current || props.completed) ? "complete" : "upcoming"
    return (
      <li data-slot="stepper-item" {...{ [`data-${status}`]: "" }} aria-current={status === "current" ? "step" : undefined} className={cn(STEP_ITEM, className)}>
        <StepLine />
        <span className={TRIGGER}>
          <span className={cn(STEP_MARK, HOVER)}>
            <StepNumber />
          </span>
        </span>
        {/* UI SDK's title and description aren't in the stand-in's tree, so plain ones take their place. */}
        <div className={STEP_BODY}>
          <div className={cn(STEP_TITLE, HOVER)}>
            <span className="sr-only hidden group-data-[complete]/step:inline">{completeLabel}: </span>
            {title}
          </div>
          {description && <div className="text-sm leading-normal text-muted-foreground">{description}</div>}
        </div>
      </li>
    )
  }
  return (
    <SdkStepperItem {...props} className={cn(STEP_ITEM, className)}>
      <StepLine />
      <StepperTrigger className={TRIGGER}>
        <StepperIndicator className={cn(STEP_MARK, HOVER)}>
          <StepNumber />
        </StepperIndicator>
      </StepperTrigger>
      {body}
    </SdkStepperItem>
  )
}

export type StepperPanelProps = Omit<ComponentProps<typeof SdkStepperPanel>, "className"> & { className?: string }

/** The current step's content. */
export function StepperPanel({ className, ...props }: StepperPanelProps) {
  const standIn = useContext(StandInContext)
  if (standIn) {
    return props.value === (standIn.value ?? standIn.values[0]) ? (
      <div data-slot="stepper-panel" className={cn(PANEL, className)}>
        {props.children as ReactNode}
      </div>
    ) : null
  }
  return <SdkStepperPanel {...props} className={cn(PANEL, className)} />
}

export type StepperButtonProps = Omit<ComponentProps<typeof SdkStepperNext>, "className" | "render"> &
  Pick<ButtonProps, "variant" | "size"> & { className?: string }

function StandInButton({ off, variant, size, className, children }: { off: boolean; variant: ButtonProps["variant"]; size: ButtonProps["size"]; className?: string; children: ReactNode }) {
  return (
    <Button type="button" variant={variant} size={size} className={className} disabled={off} focusableWhenDisabled>
      {children}
    </Button>
  )
}

/** Back a step. At the first one it stays in the tab order, marked off. */
export function StepperPrevious({ variant = "glass", size = "sm", className, children = "Back", ...props }: StepperButtonProps) {
  const standIn = useContext(StandInContext)
  if (standIn) return <StandInButton off={currentIndex(standIn) === 0} variant={variant} size={size} className={className}>{children as ReactNode}</StandInButton>
  return (
    <SdkStepperPrevious {...props} render={<Button variant={variant} size={size} className={className} />}>
      {children}
    </SdkStepperPrevious>
  )
}

/** On a step. At the last one it's marked off: put your own button there to finish. */
export function StepperNext({ variant = "primary", size = "sm", className, children = "Next", ...props }: StepperButtonProps) {
  const standIn = useContext(StandInContext)
  if (standIn) return <StandInButton off={standIn.values.length > 0 && currentIndex(standIn) === standIn.values.length - 1} variant={variant} size={size} className={className}>{children as ReactNode}</StandInButton>
  return (
    <SdkStepperNext {...props} render={<Button variant={variant} size={size} className={className} />}>
      {children}
    </SdkStepperNext>
  )
}
