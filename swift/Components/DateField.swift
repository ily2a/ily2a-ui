import SwiftUI

/// A date to press beside the calendar, like "Tomorrow".
nonisolated struct DatePreset<Value: Sendable>: Sendable {
    let label: String
    let value: Value

    init(_ label: String, value: Value) {
        self.label = label
        self.value = value
    }
}

/// The Input's box, holding a date, with a calendar that opens under it. One day, or a range.
/// (Not called DatePicker: that would replace Apple's in your app.)
struct DateField: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.isEnabled) private var isEnabled
    @Environment(\.dynamicTypeSize) private var textSize
    @State private var isOpen = false
    @State private var covered = false
    @State private var frame = CGRect.zero

    fileprivate enum Pick {
        case one(Binding<Date?>, [DatePreset<Date>])
        case range(Binding<ClosedRange<Date>?>, [DatePreset<ClosedRange<Date>>])
    }

    private let label: LocalizedStringKey
    private let pick: Pick
    private let bounds: ClosedRange<Date>?
    private let monthPicker: Bool
    private let isUnavailable: (Date) -> Bool
    private let prompt: LocalizedStringKey?
    private let description: LocalizedStringKey?
    private let error: String?

    /// - Parameters:
    ///   - bounds: The first and last day that can be picked.
    ///   - monthPicker: The month's name opens wheels for the month and the year, for days far away like a birthday.
    ///   - isUnavailable: Days that can't be picked. They're crossed out.
    ///   - presets: Dates to pick in one press, under the calendar.
    ///   - prompt: Shown while it's open and empty.
    ///   - description: A line under the field.
    ///   - error: What's wrong. The field shows as invalid while it's set.
    init(
        _ label: LocalizedStringKey, selection: Binding<Date?>, in bounds: ClosedRange<Date>? = nil, monthPicker: Bool = false, isUnavailable: @escaping (Date) -> Bool = { _ in false },
        presets: [DatePreset<Date>] = [], prompt: LocalizedStringKey? = nil, description: LocalizedStringKey? = nil, error: String? = nil
    ) {
        self.init(label: label, pick: .one(selection, presets), bounds: bounds, monthPicker: monthPicker, isUnavailable: isUnavailable, prompt: prompt, description: description, error: error)
    }

    /// Two dates in one field, like a stay.
    init(
        _ label: LocalizedStringKey, range: Binding<ClosedRange<Date>?>, in bounds: ClosedRange<Date>? = nil, monthPicker: Bool = false, isUnavailable: @escaping (Date) -> Bool = { _ in false },
        presets: [DatePreset<ClosedRange<Date>>] = [], prompt: LocalizedStringKey? = nil, description: LocalizedStringKey? = nil, error: String? = nil
    ) {
        self.init(label: label, pick: .range(range, presets), bounds: bounds, monthPicker: monthPicker, isUnavailable: isUnavailable, prompt: prompt, description: description, error: error)
    }

    private init(
        label: LocalizedStringKey, pick: Pick, bounds: ClosedRange<Date>?, monthPicker: Bool, isUnavailable: @escaping (Date) -> Bool,
        prompt: LocalizedStringKey?, description: LocalizedStringKey?, error: String?
    ) {
        self.label = label
        self.pick = pick
        self.bounds = bounds
        self.monthPicker = monthPicker
        self.isUnavailable = isUnavailable
        self.prompt = prompt
        self.description = description
        self.error = error
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            field
                .accessibilityHidden(true)
                .onTapGesture { open() }
                .onGeometryChange(for: CGRect.self) { $0.frame(in: .global) } action: { frame = $0 }
                .overlay {
                    // What VoiceOver gets: one button. In a real one, it would find the floated label as a text of its own.
                    Color.clear
                        .allowsHitTesting(false)
                        .accessibilityElement()
                        .accessibilityAddTraits(.isButton)
                        .accessibilityLabel(Text(label))
                        .accessibilityValue(Text(verbatim: reading))
                        .accessibilityHint(hint)
                        .accessibilityAction { open() }
                }
            FieldMessages(description: description, error: error)
        }
        .opacity(isEnabled ? 1 : 0.5)
        .announces(error)
        .fullScreenCover(isPresented: $covered) {
            FieldPopup(field: frame, isOpen: $isOpen, left: { cover(false) }) { panel }
                .presentationBackground(.clear)
        }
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
            Self.glyph.icon(20).foregroundStyle(theme.mutedForeground)
        }
        .modifier(FloatingField(label: label, floated: isOpen || !reading.isEmpty, active: isOpen, invalid: error != nil))
        .contentShape(Rectangle())
    }

    private var panel: some View {
        VStack(spacing: 8) {
            switch pick {
            case .one(let day, let presets):
                Ily2aCalendar(selection: closing(day), in: bounds, monthPicker: monthPicker, isUnavailable: isUnavailable)
                buttons(presets.map { preset in (preset.label, { closing(day).wrappedValue = preset.value }) })
            case .range(let range, let presets):
                Ily2aCalendar(range: closing(range), in: bounds, monthPicker: monthPicker, isUnavailable: isUnavailable)
                buttons(presets.map { preset in (preset.label, { closing(range).wrappedValue = preset.value }) })
            }
        }
        .padding(4)
        .environment(\.ily2aInPanel, true)
        .accessibilityElement(children: .contain)
        .accessibilityLabel(Text(label))
    }

    @ViewBuilder private func buttons(_ presets: [(String, () -> Void)]) -> some View {
        if !presets.isEmpty {
            theme.border.frame(height: 1)
            ScrollView(.horizontal) {
                HStack(spacing: 8) {
                    ForEach(presets.indices, id: \.self) { index in
                        Button(action: presets[index].1) { Text(verbatim: presets[index].0) }.buttonStyle(.ily2a(.glass, size: .sm))
                    }
                }
                .padding(8)
            }
            .scrollIndicators(.hidden)
            .scrollBounceBehavior(.basedOnSize, axes: .horizontal)
        }
    }

    /// A pick closes the calendar, once the thumb has got there.
    private func closing<Value>(_ value: Binding<Value>) -> Binding<Value> {
        Binding { value.wrappedValue } set: { next in
            value.wrappedValue = next
            Task {
                try? await Task.sleep(for: .milliseconds(200))
                isOpen = false
            }
        }
    }

    private var reading: String {
        switch pick {
        case .one(let day, _):
            return day.wrappedValue?.formatted(date: .long, time: .omitted) ?? ""
        case .range(let range, _):
            guard let range = range.wrappedValue else { return "" }
            guard !Calendar.current.isDate(range.lowerBound, inSameDayAs: range.upperBound) else {
                return range.lowerBound.formatted(.dateTime.day().month().year())
            }
            return (range.lowerBound..<range.upperBound).formatted(.interval.day().month(.abbreviated).year())
        }
    }

    private var hint: Text {
        if let error { Text(error) } else if let description { Text(description) } else { Text(verbatim: "") }
    }

    private func open() {
        guard isEnabled else { return }
        // A keyboard left up by another field would cover the calendar.
        UIApplication.shared.sendAction(#selector(UIResponder.resignFirstResponder), to: nil, from: nil, for: nil)
        isOpen = true
        cover(true)
    }

    private func cover(_ on: Bool) {
        var transaction = Transaction()
        transaction.disablesAnimations = true
        withTransaction(transaction) { covered = on }
    }

    /// Hugeicons' calendar-03.
    private static var glyph: Glyph {
        Glyph(
            "M16 2V6M8 2V6",
            "M13 4H11C7.22876 4 5.34315 4 4.17157 5.17157C3 6.34315 3 8.22876 3 12V14C3 17.7712 3 19.6569 4.17157 20.8284C5.34315 22 7.22876 22 11 22H13C16.7712 22 18.6569 22 19.8284 20.8284C21 19.6569 21 17.7712 21 14V12C21 8.22876 21 6.34315 19.8284 5.17157C18.6569 4 16.7712 4 13 4Z",
            "M3 10H21 M7.5 14H7.6M12 14H12.1M16.5 14H16.6M7.5 18H7.6M12 18H12.1"
        )
    }
}

/// A panel over the screen, against a field: under it, or over it where there's more room. It grows out of the field.
private struct FieldPopup<Content: View>: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var shown = false
    @State private var size = CGSize.zero

    /// Where the field is on the screen.
    let field: CGRect
    @Binding var isOpen: Bool
    let left: () -> Void
    @ViewBuilder let content: Content

    private static var gap: CGFloat { 6 }
    private static var margin: CGFloat { 8 }

    var body: some View {
        GeometryReader { screen in
            let origin = screen.frame(in: .global).origin
            let top = field.minY - origin.y - Self.gap
            let bottom = field.maxY - origin.y + Self.gap
            let below = screen.size.height - bottom - Self.margin
            let above = top - Self.margin
            let down = below >= size.height || below >= above
            // Whole on the screen, over the field if it has to be.
            let y = min(max(Self.margin, down ? bottom : top - size.height), max(Self.margin, screen.size.height - size.height - Self.margin))
            let width = min(max(field.width, 320), screen.size.width - Self.margin * 2, 400)
            let x = min(max(Self.margin, field.minX - origin.x), screen.size.width - width - Self.margin)
            let shape = RoundedRectangle(cornerRadius: theme.radius * 1.5)
            Color.clear
                .contentShape(Rectangle())
                .ignoresSafeArea()
                .onTapGesture { isOpen = false }
                .accessibilityHidden(true)
            content
                .fixedSize(horizontal: false, vertical: true)
                .frame(width: width)
                .background { shape.fill(theme.card).shadow(color: theme.shadow, radius: 16, y: 8) }
                .overlay { shape.strokeBorder(theme.border) }
                .onGeometryChange(for: CGSize.self) { $0.size } action: { size = $0 }
                .scaleEffect(shown || reduceMotion ? 1 : 0.97, anchor: down ? .top : .bottom)
                .opacity(shown ? 1 : 0)
                .offset(x: x, y: y)
        }
        .accessibilityAction(.escape) { isOpen = false }
        .onAppear { withAnimation(Ily2aMotion.ease) { shown = true } }
        .onChange(of: isOpen) { _, open in
            withAnimation(open ? Ily2aMotion.ease : .timingCurve(0.23, 1, 0.32, 1, duration: 0.15)) {
                shown = open
            } completion: {
                if !isOpen { left() }
            }
        }
    }
}
