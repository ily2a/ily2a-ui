"use client"

import { Pagination, type PaginationSize } from "@/registry/pagination/pagination"

export function PaginationDemo({ size, label = "Posts" }: { size?: PaginationSize; label?: string }) {
  return <Pagination aria-label={label} pageCount={10} defaultPage={2} size={size} />
}
