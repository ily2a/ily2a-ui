"use client"

import { Button } from "@/registry/button/button"
import { Input } from "@/registry/input/input"
import { Popover, PopoverClose, PopoverContent, PopoverDescription, PopoverTitle, PopoverTrigger } from "@/registry/popover/popover"
import { Switch } from "@/registry/switch/switch"

export function PopoverDemo() {
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="glass" />}>Invite</PopoverTrigger>
      <PopoverContent>
        <PopoverTitle>Invite somebody</PopoverTitle>
        <PopoverDescription>They get a link by email.</PopoverDescription>
        <Input label="Email" type="email" autoComplete="off" />
        <PopoverClose render={<Button />}>Send it</PopoverClose>
      </PopoverContent>
    </Popover>
  )
}

export function SettingsPopoverDemo() {
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="glass" />}>Notify me</PopoverTrigger>
      <PopoverContent side="right" align="start" aria-label="Notify me about" className="w-56">
        <Switch label="Replies" defaultChecked />
        <Switch label="Releases" />
      </PopoverContent>
    </Popover>
  )
}
