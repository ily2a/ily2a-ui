"use client"

import { Avatar, AvatarGroup } from "@/registry/avatar/avatar"
import { Tooltip, TooltipGroup } from "@/registry/tooltip/tooltip"

const PEOPLE = ["Ada Lovelace", "Grace Hopper", "Alan Turing", "Radia Perlman", "Karen Jones", "Tim Lee", "Joan Clarke"]

export function TeamDemo() {
  return (
    <AvatarGroup aria-label="Team" max={4}>
      {PEOPLE.map((name) => <Avatar key={name} name={name} />)}
    </AvatarGroup>
  )
}

export function NamedTeamDemo() {
  return (
    <TooltipGroup>
      <AvatarGroup aria-label="Team" max={4}>
        {PEOPLE.map((name) => (
          <Tooltip key={name} label={name}>
            <Avatar name={name} render={<button type="button" />} />
          </Tooltip>
        ))}
      </AvatarGroup>
    </TooltipGroup>
  )
}
