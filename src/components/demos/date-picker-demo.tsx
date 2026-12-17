"use client"

import { DatePicker, DateRangePicker } from "@/registry/date-picker/date-picker"

// Fixed dates, so the docs look the same on any day.
const TODAY = "2027-01-12"

export function DatePickerDemo() {
  return <DatePicker label="Start date" today={TODAY} className="w-full max-w-80" />
}

export function StayDemo() {
  return (
    <DateRangePicker
      aria-label="Your stay"
      startLabel="Check in"
      endLabel="Check out"
      min={TODAY}
      today={TODAY}
      presets={[
        { label: "This weekend", value: ["2027-01-15", "2027-01-17"] },
        { label: "Next week", value: ["2027-01-18", "2027-01-24"] },
      ]}
      className="max-w-96"
    />
  )
}

export function BirthdayDemo() {
  return (
    <DatePicker
      label="Date of birth"
      description="You can type it too."
      selects
      today={TODAY}
      min="1920-01-01"
      max={TODAY}
      defaultMonth="1995-06"
      className="w-full max-w-80"
    />
  )
}
