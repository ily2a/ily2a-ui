"use client"

import { Button } from "@/registry/button/button"
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
} from "@/registry/dialog/dialog"
import { Input } from "@/registry/input/input"

export function DialogDemo() {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="glass" />}>Edit profile</DialogTrigger>
      <DialogContent>
        <DialogTitle>Edit profile</DialogTitle>
        <DialogDescription>It shows next to everything you post.</DialogDescription>
        <DialogBody className="flex flex-col gap-4">
          <Input label="Name" autoComplete="off" />
          <Input label="Handle" autoComplete="off" />
        </DialogBody>
        <DialogFooter>
          <DialogClose render={<Button variant="glass" />}>Cancel</DialogClose>
          <DialogClose render={<Button />}>Save</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

const HOUSE_RULES = [
  "Take the bins out when they're full, not when they're a sculpture.",
  "The last coffee comes with the duty of making more coffee.",
  "Headphones on means no. Headphones half on means make it quick.",
  "Nobody moves the plant. The plant likes it there.",
  "If you break it, say so. If you fix it, also say so, we'd like to know how.",
  "Meetings over an hour owe everybody a biscuit.",
  "The good chair belongs to whoever sat in it first this morning.",
  "Label your lunch, or accept what happens to it.",
  "Whiteboards are wiped on Friday. Photograph your genius before then.",
  "Dogs outrank everybody.",
]

export function LongDialogDemo() {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="glass" />}>Read the house rules</DialogTrigger>
      <DialogContent className="data-[presentation=dialog]:max-h-110">
        <DialogTitle>House rules</DialogTitle>
        <DialogBody>
          <ol className="flex list-decimal flex-col gap-4 pl-5 text-md text-muted-foreground">
            {HOUSE_RULES.map((rule) => <li key={rule}>{rule}</li>)}
          </ol>
        </DialogBody>
        <DialogFooter>
          <DialogClose render={<Button />}>Fair enough</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
