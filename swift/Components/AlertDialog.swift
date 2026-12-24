import SwiftUI

extension View {
    /// A question that wants an answer. A tap outside doesn't close it, it only makes it nudge. While the action runs,
    /// its button spins, and if it throws, the dialog stays open, says so, and lets them try again.
    /// - Parameters:
    ///   - title: The question.
    ///   - description: What happens if they say yes.
    ///   - confirm: The yes, named after what it does: "Delete project".
    ///   - variant: The yes button's look. Red, unless it's a harmless one.
    ///   - error: Shown over the buttons when the action throws.
    func alertDialog(
        _ title: LocalizedStringKey, description: LocalizedStringKey? = nil, isPresented: Binding<Bool>,
        confirm: LocalizedStringKey, cancel: LocalizedStringKey = "Cancel", variant: Ily2aButtonStyle.Variant = .destructive,
        error: String = String(localized: "That didn't work. Try again."), action: @escaping () async throws -> Void
    ) -> some View {
        modifier(AlertDialogPresenter(isPresented: isPresented) { left in
            AlertDialogPanel(
                title: title, description: description, confirm: confirm, cancel: cancel, variant: variant, error: error,
                isPresented: isPresented, action: action, left: left
            )
        })
    }
}

private struct AlertDialogPresenter<Panel: View>: ViewModifier {
    @State private var covered = false
    @Binding var isPresented: Bool
    let panel: (@escaping () -> Void) -> Panel

    func body(content: Content) -> some View {
        content
            .onChange(of: isPresented, initial: true) { _, open in
                if open { cover(true) }
            }
            .fullScreenCover(isPresented: $covered) {
                panel { cover(false) }.presentationBackground(.clear)
            }
    }

    private func cover(_ on: Bool) {
        var transaction = Transaction()
        transaction.disablesAnimations = true
        withTransaction(transaction) { covered = on }
    }
}

private struct AlertDialogPanel: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.accessibilityReduceTransparency) private var reduceTransparency
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var shown = false
    @State private var nudges = 0
    @State private var failed = false
    @State private var work: Task<Void, Never>?

    let title: LocalizedStringKey
    let description: LocalizedStringKey?
    let confirm: LocalizedStringKey
    let cancel: LocalizedStringKey
    let variant: Ily2aButtonStyle.Variant
    let error: String
    @Binding var isPresented: Bool
    let action: () async throws -> Void
    let left: () -> Void

    var body: some View {
        ZStack {
            theme.surfaceBlur
                .ignoresSafeArea()
                .opacity(shown ? 1 : 0)
                .onTapGesture { nudges += 1 }
                .accessibilityHidden(true)
            ViewThatFits(in: .vertical) {
                panel
                ScrollView { panel }
            }
            .frame(maxWidth: 440)
            .keyframeAnimator(initialValue: CGFloat(1), trigger: nudges) { [reduceMotion] view, scale in
                view.scaleEffect(reduceMotion ? 1 : scale)
            } keyframes: { _ in
                KeyframeTrack {
                    CubicKeyframe(nudges > 0 ? 1.025 : 1, duration: 0.13)
                    CubicKeyframe(1, duration: 0.13)
                }
            }
            .padding(20)
            .opacity(shown ? 1 : 0)
            .scaleEffect(shown || reduceMotion ? 1 : 0.98)
        }
        .accessibilityAction(.escape) { isPresented = false }
        .onAppear { withAnimation(Ily2aMotion.ease) { shown = true } }
        .onDisappear { work?.cancel() }
        .onChange(of: isPresented) { _, open in
            if !open { work?.cancel() }
            withAnimation(open ? Ily2aMotion.ease : .timingCurve(0.23, 1, 0.32, 1, duration: 0.15)) {
                shown = open
            } completion: {
                if !isPresented { left() }
            }
        }
    }

    private var panel: some View {
        let shape = RoundedRectangle(cornerRadius: theme.radius * 1.5)
        return VStack(alignment: .leading, spacing: 20) {
            VStack(alignment: .leading, spacing: 8) {
                Text(title).ily2aFont(20, weight: .bold).tracking(-0.2).accessibilityAddTraits(.isHeader)
                if let description { Text(description).ily2aFont(14).foregroundStyle(theme.mutedForeground) }
            }
            VStack(alignment: .leading, spacing: 12) {
                // Before the buttons, so it's read where it's seen.
                if failed { Text(verbatim: error).ily2aFont(14).foregroundStyle(theme.destructive) }
                ViewThatFits(in: .horizontal) {
                    HStack(spacing: 12) { answers }.frame(maxWidth: .infinity, alignment: .trailing)
                    VStack(spacing: 12) { answers }.environment(\.ily2aFullWidth, true)
                }
            }
        }
        .fixedSize(horizontal: false, vertical: true)
        .padding(24)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background {
            if reduceTransparency { shape.fill(theme.card) } else { Color.clear.glassEffect(.regular.tint(theme.surfaceBlur), in: shape).followsIly2aTheme() }
        }
        .overlay { shape.strokeBorder(theme.primary) }
        .foregroundStyle(theme.foreground)
        .contentShape(shape)
    }

    /// The way out comes first, and still works while the action runs: it cancels it.
    @ViewBuilder private var answers: some View {
        Button(cancel) { isPresented = false }.buttonStyle(.ily2a(.glass))
        Button(confirm, action: run).buttonStyle(.ily2a(variant)).ily2aLoading(work != nil)
    }

    private func run() {
        guard work == nil else { return }
        failed = false
        work = Task {
            do {
                try await action()
                if !Task.isCancelled { isPresented = false }
            } catch {
                guard !Task.isCancelled else { return }
                work = nil
                failed = true
                AccessibilityNotification.Announcement(self.error).post()
            }
        }
    }
}
