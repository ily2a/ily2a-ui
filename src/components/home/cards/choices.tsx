"use client"

import { Checkbox, CheckboxGroup } from "@/registry/checkbox/checkbox"
import { Radio, RadioGroup } from "@/registry/radio-group/radio-group"
import { Rating } from "@/registry/rating/rating"
import { Slider } from "@/registry/slider/slider"
import { Switch } from "@/registry/switch/switch"

export function SliderCard() {
  return (
    <div className="flex w-full max-w-72 flex-col gap-4">
      <Slider label="Volume" defaultValue={40} />
      <Slider label="Pages tonight" defaultValue={[20, 60]} thumbLabels={["From page", "To page"]} />
    </div>
  )
}

export function CheckboxCard() {
  return (
    <CheckboxGroup aria-label="Email me about" allValues={["replies", "releases", "tips"]} defaultValue={["replies"]}>
      <Checkbox parent label="Everything" />
      <Checkbox value="replies" label="Replies" className="ms-8" />
      <Checkbox value="releases" label="Releases" className="ms-8" />
      <Checkbox value="tips" label="Tips" className="ms-8" />
    </CheckboxGroup>
  )
}

export function RadioCard() {
  return (
    <RadioGroup aria-label="Reply by" defaultValue="email">
      <Radio value="email" label="Email" />
      <Radio value="call" label="A call" />
      <Radio value="pigeon" label="Pigeon" />
    </RadioGroup>
  )
}

export function SwitchCard() {
  return (
    <div className="flex w-full max-w-64 flex-col gap-4">
      <Switch label="Replies" defaultChecked />
      <Switch label="Releases" />
    </div>
  )
}

export function RatingCard() {
  return <Rating label="How was it?" defaultValue={3} />
}
