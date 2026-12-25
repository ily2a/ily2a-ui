import SwiftUI

/// A time on the clock, on no day in particular: `ClockTime(9, 30)`.
nonisolated struct ClockTime: Hashable, Comparable, Sendable {
    /// Since midnight.
    let minutes: Int

    init(_ hour: Int, _ minute: Int = 0) { minutes = min(max(hour * 60 + minute, 0), 24 * 60 - 1) }

    /// The time of a date.
    init(_ date: Date, in calendar: Calendar = .current) {
        self.init(calendar.component(.hour, from: date), calendar.component(.minute, from: date))
    }

    var hour: Int { minutes / 60 }
    var minute: Int { minutes % 60 }

    static func < (one: ClockTime, other: ClockTime) -> Bool { one.minutes < other.minutes }

    /// This time on a day.
    func on(_ day: Date, in calendar: Calendar = .current) -> Date? {
        calendar.date(bySettingHour: hour, minute: minute, second: 0, of: day)
    }

    /// As the reader's language and region write it: 9:30 AM, or 09:30.
    func formatted(in locale: Locale = .current) -> String {
        let day = Calendar.current.date(from: DateComponents(year: 2001, month: 1, day: 1, hour: hour, minute: minute)) ?? .distantPast
        return day.formatted(Date.FormatStyle(date: .omitted, time: .shortened, locale: locale))
    }
}

/// The Input's box, holding a time, with wheels that open under it. It goes with the DateField.
struct TimeField: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.isEnabled) private var isEnabled
    @Environment(\.locale) private var locale
    @Environment(\.dynamicTypeSize) private var textSize
    @Environment(\.layoutDirection) private var direction
    @State private var isOpen = false
    /// What the wheels say. An empty field stays empty until they're turned, or Done is pressed.
    @State private var draft = ClockTime(9)

    private let label: LocalizedStringKey
    @Binding private var selection: ClockTime?
    private let bounds: ClosedRange<ClockTime>?
    private let step: Int
    private let start: ClockTime
    private let presets: [(String, ClockTime)]
    private let prompt: LocalizedStringKey?
    private let description: LocalizedStringKey?
    private let error: String?

    /// - Parameters:
    ///   - bounds: The first and last time that can be picked. The wheels go no further.
    ///   - step: The minutes it stops at: 15 gives 0, 15, 30, and 45.
    ///   - start: Where the wheels stand while the field is empty.
    ///   - presets: Times to pick in one press, under the wheels, with their names.
    ///   - prompt: Shown while it's open and empty.
    ///   - description: A line under the field.
    ///   - error: What's wrong. The field shows as invalid while it's set.
    init(
        _ label: LocalizedStringKey, selection: Binding<ClockTime?>, in bounds: ClosedRange<ClockTime>? = nil, step: Int = 5, start: ClockTime = ClockTime(9),
        presets: [(String, ClockTime)] = [], prompt: LocalizedStringKey? = nil, description: LocalizedStringKey? = nil, error: String? = nil
    ) {
        self.label = label
        self._selection = selection
        self.bounds = bounds
        self.step = min(max(step, 1), 30)
        self.start = start
        self.presets = presets
        self.prompt = prompt
        self.description = description
        self.error = error
    }

    private var reading: String { selection?.formatted(in: locale) ?? "" }

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            field
                .accessibilityHidden(true)
                .onTapGesture { open() }
                .anchoredPanel(isOpen: $isOpen) { panel }
                .overlay {
                    // What VoiceOver gets: one button. In a real one, it would find the floated label as a text of its own.
                    Color.clear
                        .allowsHitTesting(false)
                        .accessibilityElement()
                        .accessibilityAddTraits(.isButton)
                        .accessibilityLabel(Text(label))
                        .accessibilityValue(Text(verbatim: reading))
                        .accessibilityHint(error.map { Text($0) } ?? description.map { Text($0) } ?? Text(verbatim: ""))
                        .accessibilityAction { open() }
                }
            FieldMessages(description: description, error: error)
        }
        .opacity(isEnabled ? 1 : 0.5)
        .announces(error)
    }

    private var field: some View {
        HStack(spacing: 12) {
            Group {
                if reading.isEmpty, isOpen, let prompt {
                    Text(prompt).foregroundStyle(theme.mutedForeground)
                } else {
                    Text(verbatim: reading.isEmpty ? " " : reading).foregroundStyle(theme.foreground)
                }
            }
            .ily2aFont(16)
            .monospacedDigit()
            .lineLimit(textSize.isAccessibilitySize ? nil : 1)
            .frame(maxWidth: .infinity, alignment: .leading)
            Self.clock.icon(20).foregroundStyle(theme.mutedForeground)
        }
        .modifier(FloatingField(label: label, floated: isOpen || !reading.isEmpty, active: isOpen, invalid: error != nil))
        .contentShape(Rectangle())
    }

    // MARK: Wheels

    /// Twelve hours and AM or PM, or twenty-four, as the reader's region tells the time.
    private var twelve: Bool { locale.hourCycle == .oneToTwelve || locale.hourCycle == .zeroToEleven }

    private var panel: some View {
        VStack(spacing: 0) {
            // The hours stand left of the minutes in every language, and AM or PM where the reading ends.
            HStack(spacing: 0) {
                if direction == .rightToLeft { halves }
                Picker(selection: hour) {
                    ForEach(0..<(twelve ? 12 : 24), id: \.self) { hour in
                        Text(verbatim: name(hour)).tag(hour)
                    }
                } label: { Text("Hour") }
                Picker(selection: minute) {
                    ForEach(Array(stride(from: 0, to: 60, by: step)), id: \.self) { Text(verbatim: two($0)).tag($0) }
                } label: { Text("Minute") }
                if direction == .leftToRight { halves }
            }
            .environment(\.layoutDirection, .leftToRight)
            .pickerStyle(.wheel)
            .labelsHidden()
            .followsIly2aTheme()
            .padding(.horizontal, 8)
            theme.border.frame(height: 1)
            HStack(spacing: 8) {
                ScrollView(.horizontal) {
                    HStack(spacing: 8) {
                        ForEach(presets.indices, id: \.self) { index in
                            Button { pick(presets[index].1) } label: { Text(verbatim: presets[index].0) }.buttonStyle(.ily2a(.glass, size: .sm))
                        }
                    }
                }
                .scrollIndicators(.hidden)
                .scrollBounceBehavior(.basedOnSize, axes: .horizontal)
                Button("Done") { pick(draft) }.buttonStyle(.ily2a(size: .sm))
            }
            .padding(12)
        }
        // The wheels don't grow, so what's around them stops too.
        .dynamicTypeSize(...DynamicTypeSize.accessibility1)
        .accessibilityElement(children: .contain)
        .accessibilityLabel(Text(label))
    }

    @ViewBuilder private var halves: some View {
        if twelve {
            Picker(selection: half) {
                Text(verbatim: Calendar.current.amSymbol).tag(0)
                Text(verbatim: Calendar.current.pmSymbol).tag(12)
            } label: { Text("AM or PM") }
        }
    }

    private func two(_ number: Int) -> String { number.formatted(.number.precision(.integerLength(2)).locale(locale)) }

    private func name(_ hour: Int) -> String {
        guard twelve else { return two(hour) }
        return (hour == 0 && locale.hourCycle == .oneToTwelve ? 12 : hour).formatted(.number.locale(locale))
    }

    private var hour: Binding<Int> {
        Binding { twelve ? draft.hour % 12 : draft.hour } set: { turn(to: ($0 + (twelve ? draft.hour / 12 * 12 : 0)), draft.minute) }
    }

    private var minute: Binding<Int> {
        Binding { draft.minute } set: { turn(to: draft.hour, $0) }
    }

    private var half: Binding<Int> {
        Binding { draft.hour / 12 * 12 } set: { turn(to: draft.hour % 12 + $0, draft.minute) }
    }

    private func turn(to hour: Int, _ minute: Int) {
        draft = fit(ClockTime(hour, minute))
        selection = draft
    }

    /// The nearest time the wheels can show, between the bounds.
    private func fit(_ time: ClockTime) -> ClockTime {
        let last = (24 * 60 - 1) / step * step
        func snapped(_ minutes: Int) -> Int { min(last, Int((Double(minutes) / Double(step)).rounded()) * step) }
        // A step that doesn't go into an hour, like 7, starts again at each one.
        let near = 60 % step == 0 ? snapped(time.minutes) : time.hour * 60 + min(59 / step, time.minute / step) * step
        guard let bounds else { return ClockTime(0, near) }
        return min(max(ClockTime(0, near), bounds.lowerBound), bounds.upperBound)
    }

    private func pick(_ time: ClockTime) {
        selection = time
        isOpen = false
    }

    private func open() {
        guard isEnabled else { return }
        draft = fit(selection ?? start)
        isOpen = true
    }

    /// Hugeicons' clock-01.
    private static var clock: Glyph {
        Glyph("M22 12C22 17.5228 17.5228 22 12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12Z", "M12 8V12L14 14")
    }
}
