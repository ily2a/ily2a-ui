import { Marker } from "@/registry/marker/marker"
import { Message } from "@/registry/message/message"

export function MarkerDemo() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-6">
      <Message from="user">Send the files.</Message>
      <Marker>Today</Marker>
      <Message from="assistant">The files are in.</Message>
    </div>
  )
}
