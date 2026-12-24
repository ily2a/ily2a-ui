import type { Metadata } from "next"
import { Code } from "@/components/docs/doc-page"
import { SwiftPage } from "@/components/docs/swift-page"

const DESCRIPTION = "Line, area, bar, pie, and donut charts in your theme's chart colours. Slide along one or tap it, and it says its numbers."

export const metadata: Metadata = { title: "Chart for SwiftUI", description: DESCRIPTION }

export default function ChartSwiftPage() {
  return (
    <SwiftPage
      item="swift-chart"
      web="/docs/components/chart"
      title="Chart"
      description={DESCRIPTION}
      clip={{ name: "chart", label: "A finger slides along a line chart, and a small panel with each month's numbers glides beside it. Then two slices of a donut are tapped. Each says its number and its share while the others dim.", width: 1206, height: 1782 }}
      clipCode={`Ily2aChart(
    "Visits by month",
    labels: ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    series: [
        ChartSeries("Desktop", values: [1240, 1580, 1420, 1910, 2230, 2050]),
        ChartSeries("Mobile", values: [860, 1120, 1390, 1310, 1720, 2160]),
    ],
    height: 256
)

Ily2aChart(
    "Visits by source", .donut,
    labels: ["Search", "Direct", "Social", "Email", "Referral"],
    series: [ChartSeries("Visits", values: [4820, 2960, 1740, 1080, 640])],
    height: 256
)`}
      usage={`import SwiftUI

struct ContentView: View {
    var body: some View {
        Ily2aChart(
            "Revenue by month", .area,
            labels: ["Jan", "Feb", "Mar"],
            series: [ChartSeries("Revenue", values: [12_400, 15_800, 14_200])]
        ) { $0.formatted(.currency(code: "EUR").precision(.fractionLength(0))) }
    }
}`}
      examples={[
        {
          title: "One series in bars",
          lead: "With one series there's no legend. The chart's name is only read out, so put it over the chart too if it needs one.",
          file: "SignUps.swift",
          code: `Ily2aChart(
    "Sign-ups by week", .bar,
    labels: ["W1", "W2", "W3", "W4"],
    series: [ChartSeries("Sign-ups", values: [42, 58, 51, 67])],
    height: 224
)`,
        },
        {
          title: "Colours",
          lead: "They come from your theme: five shades made from its primary, or your own in chartColors. A series can have one of its own too.",
          file: "Colours.swift",
          code: `VStack(spacing: 32) {
    Ily2aChart("Visits", labels: ["Jul", "Aug", "Sep"], series: [
        ChartSeries("Desktop", values: [1240, 1580, 1420]),
        ChartSeries("Mobile", values: [860, 1120, 1390]),
    ])
    Ily2aChart("Sales", .bar, labels: ["Jul", "Aug", "Sep"], series: [
        ChartSeries("Sales", values: [12, 18, 15], color: .mint),
    ])
}
.ily2aTheme(Ily2aTheme(chartColors: [.orange, .teal, .indigo]))`,
        },
      ]}
      propsLead="The legend shows from two series or two slices up. Up to five of either: fold the rest into Other. To compare close numbers, bars read better than a pie."
      props={[
        { name: "label", type: "LocalizedStringKey", default: "–", description: 'Names the chart for VoiceOver, like "Visits by month". It comes first, without a name.' },
        { name: "kind", type: ".line | .area | .bar | .pie | .donut", default: ".line", description: "How the numbers are drawn. It comes second, without a name." },
        { name: "labels", type: "[String]", default: "–", description: "Under each point, like the months, or each slice's name." },
        { name: "series", type: "[ChartSeries]", default: "–", description: "A name, a number for each label, and a colour if you want your own. A pie or a donut draws the first, clockwise from the top, so put the biggest slice first." },
        { name: "height", type: "CGFloat", default: "288", description: "Its legend included. It grows with the reader's text, up to 1.8 times." },
        { name: "empty", type: "LocalizedStringKey", default: '"No data yet."', description: "Shown when there's nothing to draw." },
        { name: "format", type: "(Double) -> String", default: "the reader's region", description: "Writes a number, on the axis, beside the finger, and for VoiceOver." },
      ]}
      differences={
        <>
          <li>It&apos;s drawn by Apple&apos;s Swift Charts, which comes with iOS. The web&apos;s is drawn in SVG.</li>
          <li>Slide along it or tap a point, where the web&apos;s follows the mouse or the arrow keys.</li>
          <li>The labels and the numbers are lists, where the web takes rows.</li>
          <li>Lines aren&apos;t named at their ends: the legend names them.</li>
          <li>Bars grow together, not one after another.</li>
          <li>The colours are the theme&apos;s <Code>chartColors</Code>, for <Code>--chart-1</Code> to <Code>--chart-5</Code>.</li>
        </>
      }
      a11y={
        <>
          <li>VoiceOver reads the chart&apos;s name, then each point with its number, and each slice with its number and its share.</li>
          <li>Colour is never the only way to tell the series or the slices apart: there&apos;s the legend, and the panel beside the finger.</li>
          <li>With large text the chart gets taller. The words along the axes stop growing before they run into each other. The legend and the panel beside the finger don&apos;t.</li>
          <li>A swipe up or down that starts on it scrolls the page.</li>
          <li>In a language that reads from right to left, it still runs from left to right.</li>
          <li>It draws in only when you scroll to it. On the screen as the page opens, it&apos;s simply there. With Reduce Motion on, it never draws in.</li>
        </>
      }
    />
  )
}
