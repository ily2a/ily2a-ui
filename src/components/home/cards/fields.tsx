"use client"

import { Combobox } from "@/registry/combobox/combobox"
import { Input, PasswordInput } from "@/registry/input/input"
import { NumberInput } from "@/registry/number-input/number-input"
import { Select } from "@/registry/select/select"
import { Textarea } from "@/registry/textarea/textarea"

export function InputCard() {
  return (
    <div className="flex w-full max-w-80 flex-col gap-4">
      <Input label="Email" type="email" autoComplete="email" />
      <PasswordInput label="Got the password?" autoComplete="off" />
    </div>
  )
}

export function TextareaCard() {
  return (
    <Textarea label="Your message" rows={3} className="w-full max-w-80" />
  )
}

export function SelectCard() {
  return (
    <Select label="Role" items={["Designer", "Engineer", "Design engineer"]} className="w-full max-w-80" />
  )
}

export function ComboboxCard() {
  return (
    <Combobox label="Country" items={["Algeria", "Belgium", "Brazil", "Canada", "France", "Japan", "Morocco", "Portugal", "Senegal", "Spain"]} className="w-full max-w-80" />
  )
}

export function NumberCard() {
  return <NumberInput label="Guests" defaultValue={8} min={1} max={120} className="w-full max-w-64" />
}
