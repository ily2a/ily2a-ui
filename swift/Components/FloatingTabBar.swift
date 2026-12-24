import Combine
import SwiftUI

/// One page of a FloatingTabBar.
nonisolated struct TabBarItem<Value: Hashable> {
    fileprivate let title: LocalizedStringKey
    fileprivate let icon: Glyph
    fileprivate let value: Value
    fileprivate let badge: Int

    /// - Parameter badge: How many new things are there. Zero shows nothing.
    init(_ title: LocalizedStringKey, icon: Glyph, value: Value, badge: Int = 0) {
        self.title = title
        self.icon = icon
        self.value = value
        self.badge = badge
    }
}

/// Your app's pages, under a glass bar that floats over them:
///
///     FloatingTabBar("Main", selection: $tab, items: [
///         TabBarItem("Home", icon: home, value: .home),
///         TabBarItem("Inbox", icon: .inbox, value: .inbox, badge: 3),
///     ]) { tab in
///         switch tab { … }
///     }
///
/// A page stays as you left it, and is made the first time it's opened. The bar leaves room under each page, and makes
/// way for the keyboard.
///
/// A NavigationStack doesn't pass that room on to what's in it. Put `.aboveTabBar()` on each of its pages:
///
///     NavigationStack { List { … }.aboveTabBar() }
struct FloatingTabBar<Value: Hashable, Page: View, End: View>: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.accessibilityReduceTransparency) private var reduceTransparency
    @Environment(\.colorSchemeContrast) private var contrast
    @Namespace private var thumb
    @State private var typing = false
    /// The pages opened so far.
    @State private var opened: Set<Value> = []
    /// What the bar takes, with the space around it.
    @State private var room: CGFloat = 0

    private let label: LocalizedStringKey
    @Binding private var selection: Value
    private let items: [TabBarItem<Value>]
    private let page: (Value) -> Page
    private let end: End
    private let onReselect: ((Value) -> Void)?

    /// - Parameters:
    ///   - label: Names the bar for VoiceOver.
    ///   - items: Three to five fit on a phone.
    ///   - page: What each one shows.
    ///   - end: After the items, like a round button to write something new.
    ///   - onReselect: Runs when the page you're on is pressed again. Most apps scroll it to its top.
    init(
        _ label: LocalizedStringKey, selection: Binding<Value>, items: [TabBarItem<Value>],
        @ViewBuilder page: @escaping (Value) -> Page, @ViewBuilder end: () -> End, onReselect: ((Value) -> Void)? = nil
    ) {
        self.label = label
        self._selection = selection
        self.items = items
        self.page = page
        self.end = end()
        self.onReselect = onReselect
    }

    var body: some View {
        ZStack {
            ForEach(items, id: \.value) { item in
                let isOn = item.value == selection
                if isOn || opened.contains(item.value) {
                    page(item.value)
                        .frame(maxWidth: .infinity, maxHeight: .infinity)
                        .opacity(isOn ? 1 : 0)
                        .allowsHitTesting(isOn)
                        .accessibilityHidden(!isOn)
                }
            }
        }
        .environment(\.ily2aTabBarRoom, typing ? 0 : room)
        .safeAreaInset(edge: .bottom, spacing: 0) {
            if !typing {
                bar
                    .padding(.horizontal, 20)
                    .padding(.vertical, 8)
                    .onGeometryChange(for: CGFloat.self) { $0.size.height } action: { room = $0 }
                    .transition(reduceMotion ? .opacity : .move(edge: .bottom).combined(with: .opacity))
            }
        }
        .onChange(of: selection, initial: true) { opened.insert(selection) }
        .onReceive(NotificationCenter.default.publisher(for: UIResponder.keyboardWillShowNotification)) { note in
            // With a real keyboard, only a thin strip of shortcuts comes up, and the bar can stay.
            let frame = note.userInfo?[UIResponder.keyboardFrameEndUserInfoKey] as? CGRect
            if (frame?.height ?? 0) > 120 { withAnimation(Ily2aMotion.ease) { typing = true } }
        }
        .onReceive(NotificationCenter.default.publisher(for: UIResponder.keyboardWillHideNotification)) { _ in
            withAnimation(Ily2aMotion.ease) { typing = false }
        }
    }

    private var bar: some View {
        let shape = RoundedRectangle(cornerRadius: theme.radius * 2)
        return HStack(spacing: 4) {
            ForEach(items, id: \.value) { item in tab(item) }
            end
        }
        .padding(6)
        .frame(maxWidth: 440)
        .background {
            if reduceTransparency { shape.fill(theme.card) } else { Color.clear.glassEffect(.regular.tint(theme.surfaceBlur), in: shape).followsIly2aTheme() }
        }
        .overlay { shape.strokeBorder(contrast == .increased ? theme.foreground.opacity(0.6) : theme.border).allowsHitTesting(false) }
        .shadow(color: theme.shadow, radius: 16, y: 8)
        // It keeps its size, as Apple's does: hold an item with large text on, and it shows big in the middle of the screen.
        .dynamicTypeSize(...DynamicTypeSize.large)
        .accessibilityElement(children: .contain)
        .accessibilityAddTraits(.isTabBar)
        .accessibilityLabel(Text(label))
    }

    private func tab(_ item: TabBarItem<Value>) -> some View {
        let isOn = item.value == selection
        return Button {
            if isOn { return onReselect?(item.value) ?? () }
            withAnimation(reduceMotion ? nil : Ily2aMotion.ease) { selection = item.value }
        } label: {
            VStack(spacing: 2) {
                item.icon.icon(24).overlay(alignment: .topTrailing) { badge(item.badge) }
                Text(item.title).ily2aFont(12, weight: .medium).lineLimit(1).minimumScaleFactor(0.8)
            }
        }
        .buttonStyle(TabBarFace(isOn: isOn, thumb: thumb))
        .accessibilityLabel(Text(item.title))
        .accessibilityValue(item.badge > 0 ? Text("\(item.badge) new") : Text(verbatim: ""))
        .accessibilityAddTraits(isOn ? .isSelected : [])
        .accessibilityShowsLargeContentViewer {
            item.icon.icon(48)
            Text(item.title)
        }
    }

    @ViewBuilder private func badge(_ count: Int) -> some View {
        if count > 0 {
            Text(verbatim: count > 99 ? "99+" : "\(count)")
                .ily2aFont(12, weight: .bold)
                .monospacedDigit()
                .foregroundStyle(theme.primaryForeground)
                .padding(.horizontal, 5)
                .frame(minWidth: 18, minHeight: 18)
                .background(theme.primary, in: Capsule())
                .fixedSize()
                .offset(x: 10, y: -6)
        }
    }
}

extension FloatingTabBar where End == EmptyView {
    init(
        _ label: LocalizedStringKey, selection: Binding<Value>, items: [TabBarItem<Value>],
        @ViewBuilder page: @escaping (Value) -> Page, onReselect: ((Value) -> Void)? = nil
    ) {
        self.init(label, selection: selection, items: items, page: page, end: { EmptyView() }, onReselect: onReselect)
    }
}

extension EnvironmentValues {
    @Entry fileprivate var ily2aTabBarRoom: CGFloat = 0
}

extension View {
    /// On a page inside a NavigationStack: keeps its end clear of the FloatingTabBar. Without a bar, it does nothing.
    func aboveTabBar() -> some View { modifier(AboveTabBar()) }
}

private struct AboveTabBar: ViewModifier {
    @Environment(\.ily2aTabBarRoom) private var room

    func body(content: Content) -> some View { content.safeAreaPadding(.bottom, room) }
}

private struct TabBarFace: ButtonStyle {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    let isOn: Bool
    let thumb: Namespace.ID

    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .scaleEffect(configuration.isPressed && !reduceMotion ? 0.95 : 1)
            .animation(Ily2aMotion.press, value: configuration.isPressed)
            .frame(maxWidth: .infinity, minHeight: 52)
            .foregroundStyle(isOn || configuration.isPressed ? theme.foreground : theme.mutedForeground)
            .background {
                if isOn {
                    RoundedRectangle(cornerRadius: theme.radius * 2 - 6)
                        .fill(theme.itemHighlight)
                        .matchedGeometryEffect(id: "thumb", in: thumb)
                }
            }
            .contentShape(Rectangle())
    }
}
