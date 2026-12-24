import SwiftUI

/// Actions behind a button:
///
///     DropdownMenu("File options") {
///         DropdownItem("Rename") { }
///         DropdownItem("Delete", role: .destructive) { }
///     } trigger: {
///         Glyph.more.icon(20)
///     }
///     .buttonStyle(.ily2a(.glass, size: .icon))
///
/// To open one by holding something, like a row or a picture, use `.dropdownMenu(_:)` on it.
struct DropdownMenu<Items: View, Trigger: View>: View {
    @State private var isOpen = false

    private let label: LocalizedStringKey
    private let items: () -> Items
    private let trigger: Trigger

    /// - Parameters:
    ///   - label: Names the button and its menu for VoiceOver.
    ///   - items: DropdownItem, DropdownToggle, DropdownChoice, DropdownSubmenu, DropdownLabel, and DropdownDivider.
    ///   - trigger: What the button shows. It takes any button style.
    init(_ label: LocalizedStringKey, @ViewBuilder items: @escaping () -> Items, @ViewBuilder trigger: () -> Trigger) {
        self.label = label
        self.items = items
        self.trigger = trigger()
    }

    var body: some View {
        Button { isOpen = true } label: { trigger }
            .accessibilityLabel(Text(label))
            .modifier(MenuPanel(label: label, isOpen: $isOpen, items: items))
    }
}

extension View {
    /// Opens a menu when this is held for a moment. A swipe still scrolls, and VoiceOver finds the menu in the actions.
    func dropdownMenu(_ label: LocalizedStringKey = "Options", @ViewBuilder items: @escaping () -> some View) -> some View {
        modifier(HeldMenu(label: label, items: items))
    }
}

private struct HeldMenu<Items: View>: ViewModifier {
    @Environment(\.isEnabled) private var isEnabled
    @State private var isOpen = false
    @State private var holds = 0

    let label: LocalizedStringKey
    let items: () -> Items

    func body(content: Content) -> some View {
        content
            .contentShape(Rectangle())
            .gesture(StillHold(isEnabled: isEnabled) {
                holds += 1
                isOpen = true
            })
            .sensoryFeedback(.impact(weight: .medium), trigger: holds)
            .accessibilityAction(named: Text(label)) { isOpen = true }
            .modifier(MenuPanel(label: label, isOpen: $isOpen, items: items))
    }
}

/// UIKit's own hold: a swipe before the time is up is left to the scroll view.
private struct StillHold: UIGestureRecognizerRepresentable {
    let isEnabled: Bool
    let act: () -> Void

    func makeUIGestureRecognizer(context: Context) -> UILongPressGestureRecognizer {
        let recognizer = UILongPressGestureRecognizer()
        recognizer.minimumPressDuration = 0.4
        recognizer.isEnabled = isEnabled
        return recognizer
    }

    func updateUIGestureRecognizer(_ recognizer: UILongPressGestureRecognizer, context: Context) {
        recognizer.isEnabled = isEnabled
    }

    func handleUIGestureRecognizerAction(_ recognizer: UILongPressGestureRecognizer, context: Context) {
        if recognizer.state == .began { act() }
    }
}

private struct MenuPanel<Items: View>: ViewModifier {
    @Environment(\.dynamicTypeSize) private var textSize
    /// What was picked. It runs once the menu has left, so it can open a dialog.
    @State private var picked: (() -> Void)?

    let label: LocalizedStringKey
    @Binding var isOpen: Bool
    let items: () -> Items

    func body(content: Content) -> some View {
        content.anchoredPanel(isOpen: $isOpen, width: textSize.isAccessibilitySize ? 340 : 240, scrolls: true, onClosed: run) {
            VStack(alignment: .leading, spacing: 0) { items() }
                .padding(4)
                .environment(\.ily2aMenu, MenuCloser { action in
                    guard isOpen else { return }
                    picked = action
                    isOpen = false
                })
                .accessibilityElement(children: .contain)
                .accessibilityLabel(Text(label))
        }
    }

    private func run() {
        let action = picked
        picked = nil
        action?()
    }
}

private nonisolated struct MenuCloser {
    var pick: @MainActor (@escaping () -> Void) -> Void = { $0() }
}

extension EnvironmentValues {
    @Entry fileprivate var ily2aMenu = MenuCloser()
}

/// An action. The menu closes, then it runs.
struct DropdownItem: View {
    @Environment(\.ily2aMenu) private var menu

    private let title: LocalizedStringKey
    private let icon: Glyph?
    private let role: ButtonRole?
    private let action: () -> Void

    /// - Parameter role: `.destructive` colours it, for what can't be undone.
    init(_ title: LocalizedStringKey, icon: Glyph? = nil, role: ButtonRole? = nil, action: @escaping () -> Void) {
        self.title = title
        self.icon = icon
        self.role = role
        self.action = action
    }

    var body: some View {
        Button(role: role) { menu.pick(action) } label: {
            MenuWords(title: title, icon: icon, destructive: role == .destructive)
        }
        .buttonStyle(MenuPress())
    }
}

/// A setting that turns on and off. The menu stays open.
struct DropdownToggle: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    private let title: LocalizedStringKey
    @Binding private var isOn: Bool

    init(_ title: LocalizedStringKey, isOn: Binding<Bool>) {
        self.title = title
        self._isOn = isOn
    }

    var body: some View {
        Button { isOn.toggle() } label: {
            HStack(spacing: 10) {
                Glyph.tick
                    .trim(from: 0, to: isOn || reduceMotion ? 1 : 0)
                    .stroke(theme.primary, style: StrokeStyle(lineWidth: 1.5, lineCap: .round, lineJoin: .round))
                    .frame(width: 14, height: 14)
                    // As wide as an icon, so the words line up.
                    .frame(width: 18)
                    .animation(reduceMotion ? nil : isOn ? .timingCurve(0.23, 1, 0.32, 1, duration: 0.32) : .timingCurve(0.55, 0, 1, 0.45, duration: 0.18), value: isOn)
                    // Gone once erased, so a round cap leaves no dot.
                    .opacity(isOn ? 1 : 0)
                    .animation(reduceMotion ? nil : .linear(duration: 0.01).delay(isOn ? 0 : 0.17), value: isOn)
                    .accessibilityHidden(true)
                MenuWords(title: title)
            }
        }
        .buttonStyle(MenuPress())
        .accessibilityAddTraits(isOn ? [.isToggle, .isSelected] : .isToggle)
    }
}

/// One of several, like a sort order. The menu stays open.
struct DropdownChoice<Value: Hashable>: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    private let title: LocalizedStringKey
    private let value: Value
    @Binding private var selection: Value

    init(_ title: LocalizedStringKey, value: Value, selection: Binding<Value>) {
        self.title = title
        self.value = value
        self._selection = selection
    }

    var body: some View {
        let isOn = selection == value
        Button { selection = value } label: {
            HStack(spacing: 10) {
                Circle()
                    .fill(theme.primary)
                    .frame(width: 6, height: 6)
                    .scaleEffect(isOn ? 1 : 0)
                    .animation(reduceMotion ? nil : .spring(duration: 0.28, bounce: 0.4), value: isOn)
                    .frame(width: 18, height: 18)
                    .accessibilityHidden(true)
                MenuWords(title: title)
            }
        }
        .buttonStyle(MenuPress())
        .accessibilityAddTraits(isOn ? .isSelected : [])
    }
}

/// More items behind one, which unfold under it.
struct DropdownSubmenu<Items: View>: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var isOpen = false

    private let title: LocalizedStringKey
    private let icon: Glyph?
    private let items: Items

    init(_ title: LocalizedStringKey, icon: Glyph? = nil, @ViewBuilder items: () -> Items) {
        self.title = title
        self.icon = icon
        self.items = items()
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            Button {
                withAnimation(reduceMotion ? nil : Ily2aMotion.ease) { isOpen.toggle() }
            } label: {
                HStack(spacing: 10) {
                    MenuWords(title: title, icon: icon)
                    Glyph.down.icon(16).foregroundStyle(theme.mutedForeground).rotationEffect(.degrees(isOpen ? 180 : 0))
                }
            }
            .buttonStyle(MenuPress())
            .accessibilityValue(isOpen ? Text("Expanded") : Text("Collapsed"))
            if isOpen {
                VStack(alignment: .leading, spacing: 0) { items }
                    // Under an icon, they start where the words over them do, and the line runs down from its middle.
                    .padding(.leading, icon == nil ? 12 : 28)
                    .overlay(alignment: .leading) { theme.border.frame(width: 1).padding(.vertical, 4).padding(.leading, icon == nil ? 10 : 18.5) }
                    .transition(.opacity)
            }
        }
    }
}

/// Names the items under it.
struct DropdownLabel: View {
    @Environment(\.ily2aTheme) private var theme
    private let title: LocalizedStringKey

    init(_ title: LocalizedStringKey) { self.title = title }

    var body: some View {
        Text(title)
            .ily2aFont(12, weight: .medium)
            .foregroundStyle(theme.mutedForeground)
            .padding(EdgeInsets(top: 8, leading: 10, bottom: 4, trailing: 10))
            .accessibilityAddTraits(.isHeader)
    }
}

struct DropdownDivider: View {
    @Environment(\.ily2aTheme) private var theme

    var body: some View {
        theme.border.frame(height: 1).padding(.horizontal, 10).padding(.vertical, 4).accessibilityHidden(true)
    }
}

private struct MenuWords: View {
    @Environment(\.ily2aTheme) private var theme
    let title: LocalizedStringKey
    var icon: Glyph?
    var destructive = false

    var body: some View {
        HStack(spacing: 10) {
            if let icon { icon.icon(18).foregroundStyle(destructive ? theme.destructive : theme.mutedForeground) }
            Text(title)
                .ily2aFont(16)
                .foregroundStyle(destructive ? theme.destructive : theme.foreground)
                .multilineTextAlignment(.leading)
                .frame(maxWidth: .infinity, alignment: .leading)
        }
    }
}

private struct MenuPress: ButtonStyle {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.isEnabled) private var isEnabled

    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .padding(.horizontal, 10)
            .padding(.vertical, 8)
            .frame(minHeight: 44)
            .background(configuration.isPressed ? theme.itemHighlight : .clear, in: RoundedRectangle(cornerRadius: theme.radius - 2))
            .contentShape(Rectangle())
            .opacity(isEnabled ? 1 : 0.5)
    }
}

nonisolated extension Glyph {
    /// Hugeicons' more-horizontal.
    static var more: Glyph {
        Glyph("M7 12C7 12.5523 6.5523 13 6 13C5.4477 13 5 12.5523 5 12C5 11.4477 5.4477 11 6 11C6.5523 11 7 11.4477 7 12Z M13 12C13 12.5523 12.5523 13 12 13C11.4477 13 11 12.5523 11 12C11 11.4477 11.4477 11 12 11C12.5523 11 13 11.4477 13 12Z M19 12C19 12.5523 18.5523 13 18 13C17.4477 13 17 12.5523 17 12C17 11.4477 17.4477 11 18 11C18.5523 11 19 11.4477 19 12Z")
    }
}
