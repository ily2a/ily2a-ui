import SwiftUI

// Temporary: facts to look up in a language that reads from the right, `-clip facts` and `-clip two`, and what the docs' video of the Chart films, `-clip chart`.
struct ThreeClipStage: View {
    let clip: String

    var body: some View {
        if clip == "chart" {
            FilmStage { ChartScene() }
        } else if clip == "opens" {
            FilmStage { OpensScene() }
        } else if clip == "places" {
            PlaceStage()
        } else if clip == "textenv" {
            TextStage(long: false).environment(\.layoutDirection, .rightToLeft)
        } else if clip.hasPrefix("text") {
            TextStage(long: clip == "textlong")
        } else {
            FactStage(clip: clip)
        }
    }
}

private struct FactStage: View {
    @Environment(\.ily2aTheme) private var theme
    @State private var time = Calendar.current.date(from: DateComponents(year: 2026, month: 6, day: 1, hour: 17, minute: 30)) ?? .now
    @State private var ours: ClockTime? = ClockTime(17, 30)
    let clip: String

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 24) {
                if clip == "two" {
                    Carousel("Ours", perView: 2) { ForEach(["One", "Two", "Three", "Four"], id: \.self) { slide("Ours \($0)") } }
                    Carousel("Other", perView: 2, loop: true) { ForEach(["One", "Two", "Three", "Four"], id: \.self) { slide("Other \($0)") } }
                } else {
                    // The same turn in both: with the clock, or against it. The left one reads from the right.
                    HStack(spacing: 40) {
                        bar.environment(\.layoutDirection, .rightToLeft)
                        bar.environment(\.layoutDirection, .leftToRight)
                    }
                    .environment(\.layoutDirection, .leftToRight)
                    // Apple's own wheels, and ours.
                    DatePicker("Apple's", selection: $time, displayedComponents: .hourAndMinute).datePickerStyle(.wheel).labelsHidden()
                    TimeField("Ours", selection: $ours)
                }
            }
            .padding(20)
            .frame(maxWidth: .infinity, alignment: .topLeading)
        }
        .background(theme.background)
        .foregroundStyle(theme.foreground)
    }

    private var bar: some View {
        Color.red.frame(width: 80, height: 10).rotationEffect(.degrees(30)).frame(width: 100, height: 60)
    }

    private func slide(_ name: String) -> some View {
        Text(verbatim: name).ily2aFont(16).frame(maxWidth: .infinity, minHeight: 60).background(theme.card)
    }
}

/// What a text renderer is given, written down as it draws.
private nonisolated enum Notes {
    nonisolated(unsafe) private static var lines: [String: String] = [:]
    private static let lock = NSLock()

    static func write(_ name: String, _ said: String) { lock.withLock { lines[name] = said } }
    static var all: String { lock.withLock { lines.sorted { $0.key < $1.key }.map { "\($0.key): \($0.value)" }.joined(separator: "\n") } }
}

private nonisolated struct NoteRenderer: TextRenderer {
    let name: String
    let padding: CGFloat
    /// Put back by what its lines stand past the left.
    let back: Bool
    let letters: Bool
    var displayPadding: EdgeInsets { EdgeInsets(top: 8, leading: padding, bottom: 8, trailing: padding) }

    func draw(layout: Text.Layout, in context: inout GraphicsContext) {
        func whole(_ x: CGFloat) -> String { x.isFinite && abs(x) < 100_000 ? "\(Int((x * 10).rounded()))" : "far" }
        func short(_ box: CGRect) -> String { "\(whole(box.minX))..\(whole(box.maxX))" }
        var said = "clip \(short(context.clipBoundingRect))"
        let first = layout.flatMap { $0.flatMap { $0.flatMap { $0.characterIndices } } }.min()
        var words = context
        if back { words.translateBy(x: -(layout.map(\.typographicBounds.rect.minX).min() ?? 0), y: 0) }
        for line in layout {
            said += " / line \(short(line.typographicBounds.rect)) from \(whole(line.origin.x))"
            for run in line {
                if letters { said += run.layoutDirection == .rightToLeft ? " <" : " >" }
                for glyph in run {
                    words.draw(glyph)
                    guard letters else { continue }
                    let box = glyph.typographicBounds.rect, which = glyph.characterIndices.map { first?.distance(to: $0) ?? -1 }
                    said += " \(which.map(String.init).joined(separator: "+"))@\(whole(box.minX))w\(whole(box.width))"
                }
            }
        }
        Notes.write(name, said)
    }
}

/// The same words, plain and through a renderer, each on a row of its own height.
private struct TextStage: View {
    @Environment(\.ily2aTheme) private var theme
    @State private var notes = ""
    let long: Bool

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            ForEach(long ? ["Light finds the words, one letter at a time, and waits.", "الضوء يجد الكلمات، حرفا بعد حرف، ثم ينتظر قليلا."] : ["Light finds the words.", "الضوء يجد الكلمات."], id: \.self) { words in
                row { Text(words) }
                row { drawn(words, "both", 16) }
                row { drawn(words, "back", 16, back: true) }
                if !long { row { drawn(words, "none", 0) } }
                row { drawn(words, "middle", 16) }.multilineTextAlignment(.center)
                row { drawn(words, "middle back", 16, back: true) }.multilineTextAlignment(.center)
                row { drawn(words, "end", 16) }.multilineTextAlignment(.trailing)
                if !long { row { drawn(words, "end back", 16, back: true) }.multilineTextAlignment(.trailing) }
            }
            Text(verbatim: notes).font(.system(size: 1)).frame(height: 1).clipped().accessibilityIdentifier("notes")
        }
        .padding(.horizontal, 20)
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        .background(theme.background)
        .foregroundStyle(theme.foreground)
        .task {
            try? await Task.sleep(for: .seconds(1))
            notes = Notes.all
        }
    }

    private func row(@ViewBuilder _ content: () -> some View) -> some View {
        content().ily2aFont(20).frame(maxWidth: .infinity, alignment: .leading).frame(height: long ? 56 : 39, alignment: .top)
    }

    private func drawn(_ words: String, _ name: String, _ padding: CGFloat, back: Bool = false) -> some View {
        let whose = words.hasPrefix("L") ? "english" : "arabic"
        return Text(words).textRenderer(NoteRenderer(name: "\(whose) \(name)", padding: padding, back: back, letters: name == "both"))
    }
}

/// Which ways of opening a row on its third place hold, and hold when the phone turns.
private struct PlaceStage: View {
    @Environment(\.ily2aTheme) private var theme

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 6) {
                ForEach(0..<9, id: \.self) { PlaceProbe(kind: $0) }
            }
            .padding(20)
        }
        .background(theme.background)
        .foregroundStyle(theme.foreground)
    }
}

private struct PlaceProbe: View {
    @Environment(\.ily2aTheme) private var theme
    @State private var page: Int? = 2
    @State private var position = ScrollPosition(id: 2, anchor: .leading)
    @State private var said = ""
    @State private var born = Date.now
    let kind: Int

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            ScrollViewReader { reader in kinds(reader) }
            Text(verbatim: "\(kind):\(said)").font(.system(size: 7)).lineLimit(3).frame(height: 28, alignment: .top).accessibilityIdentifier("place-\(kind)")
        }
    }

    @ViewBuilder private func kinds(_ reader: ScrollViewProxy) -> some View {
        switch kind {
        case 0: row().scrollPosition(id: $page, anchor: .leading)
        case 1: row().scrollPosition(id: $page, anchor: .leading).onGeometryChange(for: CGFloat.self) { $0.size.width } action: { _ in reader.scrollTo(2, anchor: .leading) }
        case 2: row().scrollPosition(id: $page, anchor: .leading).onAppear { reader.scrollTo(2, anchor: .leading) }
        case 3: row().scrollPosition($position, anchor: .leading).onGeometryChange(for: CGFloat.self) { $0.size.width } action: { _ in position.scrollTo(id: 2, anchor: .leading) }
        case 4: row(Array((0..<8).reversed())).scrollPosition(id: $page, anchor: .trailing).onGeometryChange(for: CGFloat.self) { $0.size.width } action: { _ in reader.scrollTo(2, anchor: .trailing) }
            .environment(\.layoutDirection, .leftToRight)
        case 5: row().scrollPosition(id: $page, anchor: .leading).defaultScrollAnchor(UnitPoint(x: 2.0 / 7, y: 0.5))
        case 6: row().scrollPosition(id: $page, anchor: .leading).onGeometryChange(for: CGFloat.self) { $0.size.width } action: { _ in Task { reader.scrollTo(2, anchor: .leading) } }
        case 7: row().scrollPosition(id: $page, anchor: .leading).environment(\.layoutDirection, .leftToRight)
        default: row(turned: true).scrollPosition(id: $page, anchor: .leading).scaleEffect(x: -1).environment(\.layoutDirection, .leftToRight)
        }
    }

    private func row(_ places: [Int] = Array(0..<8), turned: Bool = false) -> some View {
        ScrollView(.horizontal) {
            HStack(spacing: 16) {
                ForEach(places, id: \.self) { place in
                    Text(verbatim: "\(place)")
                        .frame(maxWidth: .infinity, minHeight: 28)
                        .background(theme.card)
                        .containerRelativeFrame(.horizontal, count: 1, spacing: 16)
                        .scaleEffect(x: turned ? -1 : 1)
                        .id(place)
                }
            }
            .scrollTargetLayout()
        }
        .scrollIndicators(.hidden)
        .scrollTargetBehavior(.viewAligned(limitBehavior: .always))
        .onScrollGeometryChange(for: Int.self) { geometry in
            Int((geometry.contentOffset.x / (geometry.containerSize.width + 16) * 100).rounded())
        } action: { _, place in note("\(place)") }
        .onChange(of: page) { note("page \(page.map(String.init) ?? "none")") }
    }

    private func note(_ what: String) { said += " \(what)@\(Int(Date.now.timeIntervalSince(born) * 1000))" }
}

/// One scene on its own, after a magenta screen that marks its start.
private struct FilmStage<Scene: View>: View {
    @Environment(\.ily2aTheme) private var theme
    @State private var started = false
    @ViewBuilder let scene: Scene

    var body: some View {
        ZStack(alignment: .top) {
            theme.background.ignoresSafeArea()
            scene
                .frame(maxWidth: .infinity, alignment: .leading)
                .padding(20)
            heartbeat
            if !started { Color(red: 1, green: 0, blue: 1).ignoresSafeArea() }
        }
        .foregroundStyle(theme.foreground)
        .statusBarHidden()
        .persistentSystemOverlays(.hidden)
        .task {
            try? await Task.sleep(for: .seconds(1.5))
            started = true
        }
    }

    /// The simulator only writes a frame down when something changes. A dot that never rests, above what the video shows, keeps it writing.
    private var heartbeat: some View {
        TimelineView(.animation) { context in
            Rectangle()
                .fill(Int(context.date.timeIntervalSinceReferenceDate * 30) % 2 == 0 ? Color.black : Color.white)
                .frame(width: 3, height: 3)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        .padding(.leading, 60)
        .padding(.top, 20)
        .ignoresSafeArea()
        .allowsHitTesting(false)
        .accessibilityHidden(true)
    }
}

/// A carousel that goes round, put on the page and taken off it, to see its very first picture.
private struct OpensScene: View {
    @Environment(\.ily2aTheme) private var theme
    @State private var shown = false

    var body: some View {
        VStack(spacing: 40) {
            Color.clear.frame(height: 60)
            if shown {
                Carousel("Round and round", loop: true) {
                    ForEach(["North", "East", "South", "West"], id: \.self) { Text($0).ily2aFont(40, weight: .bold).frame(maxWidth: .infinity, minHeight: 180).background(theme.card) }
                }
            }
        }
        .task {
            try? await Task.sleep(for: .seconds(3))
            for _ in 0..<8 {
                shown.toggle()
                try? await Task.sleep(for: .seconds(0.7))
            }
        }
    }
}

private struct ChartScene: View {
    var body: some View {
        VStack(spacing: 40) {
            Ily2aChart(
                "Visits by month", labels: ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
                series: [
                    ChartSeries("Desktop", values: [1240, 1580, 1420, 1910, 2230, 2050]),
                    ChartSeries("Mobile", values: [860, 1120, 1390, 1310, 1720, 2160]),
                ], height: 256
            )
            Ily2aChart(
                "Visits by source", .donut, labels: ["Search", "Direct", "Social", "Email", "Referral"],
                series: [ChartSeries("Visits", values: [4820, 2960, 1740, 1080, 640])], height: 256
            )
        }
    }
}
