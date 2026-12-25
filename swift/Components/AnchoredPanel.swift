import SwiftUI

extension View {
    /// A panel over the screen, against this view: under it, or over it where there's more room. It grows out of it.
    /// - Parameters:
    ///   - width: The panel's. Without one, it's as wide as this view, from 320 to 400 points.
    ///   - scrolls: It stays beside this view, and scrolls when there's no room for all of it there. Without it, it stays whole
    ///     as long as the screen has the room, over this view if it has to be, and scrolls only when it's taller than that.
    ///   - onClosed: Runs once it has left the screen, so what it opens next has room to open.
    func anchoredPanel(
        isOpen: Binding<Bool>, width: CGFloat? = nil, scrolls: Bool = false, onClosed: @escaping () -> Void = {},
        @ViewBuilder panel: @escaping () -> some View
    ) -> some View {
        modifier(Anchored(isOpen: isOpen, width: width, scrolls: scrolls, onClosed: onClosed, panel: panel))
    }
}

private struct Anchored<Panel: View>: ViewModifier {
    /// The clear cover the panel stands on. It goes once the panel has left.
    @State private var covered = false
    @State private var anchor = CGRect.zero

    @Binding var isOpen: Bool
    let width: CGFloat?
    let scrolls: Bool
    let onClosed: () -> Void
    @ViewBuilder let panel: () -> Panel

    func body(content: Content) -> some View {
        content
            .onGeometryChange(for: CGRect.self) { $0.frame(in: .global) } action: { anchor = $0 }
            // It can be open from the start.
            .onChange(of: isOpen, initial: true) { _, open in
                guard open, !covered else { return }
                // A keyboard left up by another field would cover the panel.
                UIApplication.shared.sendAction(#selector(UIResponder.resignFirstResponder), to: nil, from: nil, for: nil)
                cover(true)
            }
            .fullScreenCover(isPresented: $covered, onDismiss: onClosed) {
                PanelStage(anchor: $anchor, width: width, scrolls: scrolls, isOpen: $isOpen, left: { cover(false) }) { panel() }
                    .presentationBackground(.clear)
            }
    }

    private func cover(_ on: Bool) {
        var transaction = Transaction()
        transaction.disablesAnimations = true
        withTransaction(transaction) { covered = on }
    }
}

private struct PanelStage<Content: View>: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.layoutDirection) private var direction
    @State private var shown = false
    /// Open and still. From here, a change of height glides.
    @State private var settled = false
    @State private var height: CGFloat = 0

    /// Where the view it opened from is on the screen. A binding, as the panel can be here before that's known, and the phone can be turned.
    @Binding var anchor: CGRect
    let width: CGFloat?
    let scrolls: Bool
    @Binding var isOpen: Bool
    let left: () -> Void
    @ViewBuilder let content: Content

    private static var gap: CGFloat { 6 }
    private static var margin: CGFloat { 8 }

    var body: some View {
        GeometryReader { screen in
            let origin = screen.frame(in: .global).origin
            let top = anchor.minY - origin.y - Self.gap
            let bottom = anchor.maxY - origin.y + Self.gap
            let below = screen.size.height - bottom - Self.margin
            let above = top - Self.margin
            let down = below >= height || below >= above
            let tall = max(0, min(height, scrolls ? (down ? below : above) : screen.size.height - Self.margin * 2))
            // On the screen, over the anchor if it has to be.
            let y = min(max(Self.margin, down ? bottom : top - tall), max(Self.margin, screen.size.height - tall - Self.margin))
            let wide = min(width ?? min(max(anchor.width, 320), 400), screen.size.width - Self.margin * 2)
            // One with a width of its own lines up with the nearer side of what it opened from.
            let ends = width != nil && anchor.midX - origin.x > screen.size.width / 2
            let x = min(max(Self.margin, (ends ? anchor.maxX - wide : anchor.minX) - origin.x), screen.size.width - wide - Self.margin)
            let grows = UnitPoint(x: width == nil ? 0.5 : min(1, max(0, (anchor.midX - origin.x - x) / max(1, wide))), y: down ? 0 : 1)
            let shape = RoundedRectangle(cornerRadius: theme.radius * 1.5)
            Color.clear
                .contentShape(Rectangle())
                .ignoresSafeArea()
                .onTapGesture { isOpen = false }
                .accessibilityHidden(true)
            inside(tall)
                .frame(width: wide)
                .background { shape.fill(theme.card).shadow(color: theme.shadow, radius: 16, y: 8) }
                .overlay { shape.strokeBorder(theme.border).allowsHitTesting(false) }
                .scaleEffect(shown || reduceMotion ? 1 : 0.97, anchor: grows)
                .opacity(shown ? 1 : 0)
                .offset(x: x, y: y)
                .animation(settled && !reduceMotion ? Ily2aMotion.ease : nil, value: height)
        }
        // It places itself from the left, whatever side the language starts on. What's in it reads as the language does.
        .environment(\.layoutDirection, .leftToRight)
        .accessibilityAction(.escape) { isOpen = false }
        .onAppear { show(true) }
        .onChange(of: isOpen) { _, open in show(open) }
    }

    private func show(_ open: Bool) {
        withAnimation(open ? Ily2aMotion.ease : .timingCurve(0.23, 1, 0.32, 1, duration: 0.15)) {
            shown = open
        } completion: {
            if open {
                settled = true
                // Closed before it was on the screen, when nothing here could hear it.
                if !isOpen, shown { show(false) }
            } else if !isOpen {
                left()
            }
        }
    }

    private func inside(_ tall: CGFloat) -> some View {
        ScrollView {
            content
                .environment(\.layoutDirection, direction)
                .fixedSize(horizontal: false, vertical: true)
                .onGeometryChange(for: CGFloat.self) { $0.size.height } action: { height = $0 }
        }
        .scrollBounceBehavior(.basedOnSize)
        // Cut short, it says so once it has opened.
        .scrollIndicatorsFlash(trigger: settled)
        .frame(height: tall)
        .clipShape(RoundedRectangle(cornerRadius: theme.radius * 1.5))
    }
}
