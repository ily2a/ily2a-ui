import SwiftUI

/// A panel that grows out of its button and holds anything: a form, a few settings, a note.
///
///     Popover("Invite somebody", description: "They get a link by email.") {
///         Input("Email", text: $email)
///         PopoverClose("Send it") { invite() }.buttonStyle(.ily2a)
///     } trigger: {
///         Text("Invite")
///     }
///     .buttonStyle(.ily2a(.glass))
struct Popover<Content: View, Trigger: View>: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.dynamicTypeSize) private var textSize
    @State private var own = false
    /// What the button that closed it does. It runs once the panel has left, so it can open a dialog.
    @State private var next: (() -> Void)?

    private let title: LocalizedStringKey
    private let description: LocalizedStringKey?
    private let showsTitle: Bool
    private let width: CGFloat
    private let bound: Binding<Bool>?
    private let content: () -> Content
    private let trigger: Trigger

    /// - Parameters:
    ///   - title: Names the panel, at its top and for VoiceOver.
    ///   - description: A line under the title.
    ///   - showsTitle: Without it, only VoiceOver gets the title.
    ///   - width: In points. It's never wider than the screen.
    ///   - isOpen: Opens and closes it from your code. Without it, it looks after itself.
    ///   - content: What's in it, with its styles: one set outside, like `.toggleStyle(_:)`, doesn't reach it. A `PopoverClose`
    ///     closes it.
    ///   - trigger: What the button shows. It takes any button style. A button with only an icon needs a name:
    ///     put `.accessibilityLabel(_:)` on the Popover.
    init(
        _ title: LocalizedStringKey, description: LocalizedStringKey? = nil, showsTitle: Bool = true, width: CGFloat = 288, isOpen: Binding<Bool>? = nil,
        @ViewBuilder content: @escaping () -> Content, @ViewBuilder trigger: () -> Trigger
    ) {
        self.title = title
        self.description = description
        self.showsTitle = showsTitle
        self.width = width
        self.bound = isOpen
        self.content = content
        self.trigger = trigger()
    }

    private var isOpen: Binding<Bool> { bound ?? $own }

    var body: some View {
        Button { isOpen.wrappedValue = true } label: { trigger }
            .anchoredPanel(isOpen: isOpen, width: textSize.isAccessibilitySize ? max(width, 340) : width, scrolls: true, onClosed: run) { panel }
    }

    private var panel: some View {
        VStack(alignment: .leading, spacing: 16) {
            if showsTitle || description != nil {
                VStack(alignment: .leading, spacing: 4) {
                    if showsTitle { Text(title).ily2aFont(16, weight: .bold).accessibilityAddTraits(.isHeader) }
                    if let description { Text(description).ily2aFont(14).foregroundStyle(theme.mutedForeground) }
                }
                .fixedSize(horizontal: false, vertical: true)
            }
            content()
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(16)
        .foregroundStyle(theme.foreground)
        // The style on the Popover is for its button, not for the ones in it.
        .buttonStyle(.automatic)
        .environment(\.ily2aPopover, PopoverCloser { action in
            guard isOpen.wrappedValue else { return }
            next = action
            isOpen.wrappedValue = false
        })
        .accessibilityElement(children: .contain)
        .accessibilityLabel(Text(title))
    }

    private func run() {
        let action = next
        next = nil
        action?()
    }
}

/// A button that closes the popover it's in, then runs its action. It takes any button style.
struct PopoverClose<Label: View>: View {
    @Environment(\.ily2aPopover) private var popover

    private let action: () -> Void
    private let label: Label

    /// - Parameter action: Runs once the panel has left the screen.
    init(action: @escaping () -> Void = {}, @ViewBuilder label: () -> Label) {
        self.action = action
        self.label = label()
    }

    var body: some View { Button { popover.close(action) } label: { label } }
}

extension PopoverClose where Label == Text {
    init(_ title: LocalizedStringKey, action: @escaping () -> Void = {}) {
        self.init(action: action) { Text(title) }
    }
}

private nonisolated struct PopoverCloser {
    var close: @MainActor (@escaping () -> Void) -> Void = { $0() }
}

extension EnvironmentValues {
    @Entry fileprivate var ily2aPopover = PopoverCloser()
}
