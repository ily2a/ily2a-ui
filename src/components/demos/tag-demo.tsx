"use client"

import { TagInput } from "@/registry/tag-input/tag-input"

const SKILLS = ["Accessibility", "Branding", "Design systems", "Figma", "Motion", "Next.js", "Prototyping", "React", "Shaders", "Tailwind", "TypeScript", "User research"]
const TOPICS = ["Architecture", "Film", "Games", "Music", "Photography", "Science", "Travel"]

export function TagDemo() {
  return <TagInput label="Skills" defaultValue={["Figma", "Motion"]} suggestions={SKILLS} placeholder="Add a skill" className="w-full max-w-90" />
}

export function EmailsDemo() {
  return (
    <TagInput
      label="Invite people"
      description="Press Enter or a comma after each one, or paste a list."
      placeholder="name@example.com"
      validate={(email) => (/^\S+@\S+\.\S+$/.test(email) ? null : `${email} isn't an email address.`)}
      className="w-full max-w-90"
    />
  )
}

export function TopicsDemo() {
  return <TagInput label="Topics" description="Up to three." suggestions={TOPICS} onlySuggestions max={3} placeholder="Pick a topic" className="w-full max-w-90" />
}
