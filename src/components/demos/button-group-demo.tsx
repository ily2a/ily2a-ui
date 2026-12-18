import { Button } from "@/registry/button/button"
import { ButtonGroup, ButtonGroupSeparator } from "@/registry/button-group/button-group"

export function ButtonGroupDemo() {
  return (
    <ButtonGroup aria-label="Invoice">
      <Button variant="surface">Copy</Button>
      <Button variant="surface">Archive</Button>
      <ButtonGroupSeparator />
      <Button variant="surface">Delete</Button>
    </ButtonGroup>
  )
}
