"use client"

import { useRef } from "react"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/registry/alert-dialog/alert-dialog"
import { Button } from "@/registry/button/button"

export function AlertDialogDemo() {
  return (
    <AlertDialog>
      <AlertDialogTrigger render={<Button variant="glass" />}>Delete project</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogTitle>Delete this project?</AlertDialogTitle>
        <AlertDialogDescription>Its files go too, for everybody on the team. There&apos;s no undo.</AlertDialogDescription>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep it</AlertDialogCancel>
          <AlertDialogAction>Delete</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

export function FailingAlertDialogDemo() {
  const tries = useRef(0)
  // The first try fails, the next one works.
  const publish = async () => {
    await new Promise((resolve) => setTimeout(resolve, 1200))
    if (tries.current++ % 2 === 0) throw new Error("offline")
  }
  return (
    <AlertDialog>
      <AlertDialogTrigger render={<Button variant="glass" />}>Publish</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogTitle>Publish it now?</AlertDialogTitle>
        <AlertDialogDescription>2,000 people get an email about it.</AlertDialogDescription>
        <AlertDialogFooter>
          <AlertDialogCancel>Not yet</AlertDialogCancel>
          <AlertDialogAction variant="primary" action={publish} error="The server didn't answer. Try again.">Publish</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
