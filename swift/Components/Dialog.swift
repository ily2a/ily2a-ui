import SwiftUI

extension View {
    /// A glass dialog: on an iPhone it comes up from the bottom, and you drag it down to close; on an iPad it
    /// stands in the middle. It's as tall as what's in it. The footer's buttons stack when there's no room.
    func dialog<Content: View, Footer: View>(
        _ title: LocalizedStringKey,
        description: LocalizedStringKey? = nil,
        isPresented: Binding<Bool>,
        @ViewBuilder content: @escaping () -> Content,
        @ViewBuilder footer: @escaping () -> Footer
    ) -> some View {
        modifier(DialogPresenter(title: title, description: description, isPresented: isPresented, panelContent: content, footer: footer))
    }
}

/// Opens a clear cover at once, and closes it once the panel has left. Being a cover, VoiceOver stays in it.
/// Not Apple's sheet: iOS floats that 8pt from the screen's edges, shrunk, on a glass of its own.
private struct DialogPresenter<PanelContent: View, Footer: View>: ViewModifier {
    @State private var covered = false

    let title: LocalizedStringKey
    let description: LocalizedStringKey?
    @Binding var isPresented: Bool
    @ViewBuilder let panelContent: () -> PanelContent
    @ViewBuilder let footer: () -> Footer

    func body(content: Content) -> some View {
        content
            .onChange(of: isPresented, initial: true) { _, open in
                if open { cover(true) }
            }
            .fullScreenCover(isPresented: $covered) {
                DialogPanel(
                    title: title, description: description, isPresented: $isPresented,
                    content: panelContent(), footer: footer(), left: { cover(false) }
                )
                .presentationBackground(.clear)
            }
    }

    private func cover(_ on: Bool) {
        var transaction = Transaction()
        transaction.disablesAnimations = true
        withTransaction(transaction) { covered = on }
    }
}

private struct DialogPanel<Content: View, Footer: View>: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.accessibilityReduceTransparency) private var reduceTransparency
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.horizontalSizeClass) private var sizeClass
    /// Around the middle. It grows with the text, so a field's floated label keeps clear of what's above it.
    @ScaledMetric(relativeTo: .callout) private var gap = 20
    @State private var shown = false
    @State private var drag: CGFloat = 0
    @State private var bodyHeight: CGFloat = 0
    @State private var panelHeight: CGFloat = 0

    let title: LocalizedStringKey
    let description: LocalizedStringKey?
    @Binding var isPresented: Bool
    let content: Content
    let footer: Footer
    let left: () -> Void

    /// From the screen's edges, and inside the panel.
    private static var margin: CGFloat { 20 }
    private static var inset: CGFloat { 24 }
    private var isSheet: Bool { sizeClass == .compact }

    var body: some View {
        ZStack(alignment: isSheet ? .bottom : .center) {
            theme.surfaceBlur
                .ignoresSafeArea()
                .opacity(shown ? 1 : 0)
                .onTapGesture { isPresented = false }
                .accessibilityHidden(true)
            panel
                .frame(maxWidth: 480)
                .onGeometryChange(for: CGFloat.self) { $0.size.height } action: { panelHeight = $0 }
                .padding(Self.margin)
                .opacity(shown || (isSheet && !reduceMotion) ? 1 : 0)
                .scaleEffect(shown || isSheet || reduceMotion ? 1 : 0.98)
                .offset(y: shown || !isSheet || reduceMotion ? drag : panelHeight + Self.margin * 2)
        }
        // Down to the margin under it, over the home bar's space, but still above a keyboard.
        .ignoresSafeArea(.container, edges: isSheet ? .bottom : [])
        .accessibilityAction(.escape) { isPresented = false }
        .onAppear { withAnimation(Ily2aMotion.ease) { shown = true } }
        .onChange(of: isPresented) { _, open in
            // It closes quicker than it opens. Opened again on its way out, it turns round.
            withAnimation(open ? Ily2aMotion.ease : .timingCurve(0.23, 1, 0.32, 1, duration: 0.15)) {
                shown = open
            } completion: {
                if !isPresented { left() }
            }
        }
    }

    private var panel: some View {
        let shape = RoundedRectangle(cornerRadius: theme.radius * 1.5)
        return VStack(alignment: .leading, spacing: 0) {
            header.fixedSize(horizontal: false, vertical: true)
            // Only the middle scrolls, under a title and over buttons that stay put. The gaps
            // around it are its own, so what stands out of it, like a field's label, isn't cut.
            ScrollView {
                content
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .padding(.vertical, min(gap, 40))
                    .onGeometryChange(for: CGFloat.self) { $0.size.height } action: { bodyHeight = $0 }
            }
            .scrollBounceBehavior(.basedOnSize)
            .frame(maxHeight: bodyHeight)
            ViewThatFits(in: .horizontal) {
                HStack(spacing: 12) { footer }.frame(maxWidth: .infinity, alignment: .trailing)
                VStack(spacing: 12) { footer }.environment(\.ily2aFullWidth, true)
            }
            .fixedSize(horizontal: false, vertical: true)
        }
        .padding(.horizontal, Self.inset)
        .padding(.top, isSheet ? 36 : Self.inset)
        .padding(.bottom, Self.inset)
        .background {
            if reduceTransparency {
                shape.fill(theme.card)
            } else {
                Color.clear.glassEffect(.regular.tint(theme.surfaceBlur), in: shape).followsIly2aTheme()
            }
        }
        .overlay { shape.strokeBorder(theme.primary) }
        .overlay(alignment: .top) {
            if isSheet {
                Capsule().fill(theme.mutedForeground.opacity(0.5)).frame(width: 40, height: 4).padding(.top, 12)
                    .accessibilityHidden(true)
            }
        }
        .overlay(alignment: .topTrailing) { closeButton }
        .foregroundStyle(theme.foreground)
        .contentShape(shape)
        .gesture(dragDown, isEnabled: isSheet)
    }

    private var dragDown: some Gesture {
        DragGesture(coordinateSpace: .global)
            .onChanged { drag = max(0, $0.translation.height) }
            .onEnded { value in
                // Past a third of it, or thrown down.
                if value.translation.height > 0, value.predictedEndTranslation.height > panelHeight / 3 {
                    isPresented = false
                } else {
                    withAnimation(reduceMotion ? nil : Ily2aMotion.ease) { drag = 0 }
                }
            }
    }

    private var header: some View {
        VStack(alignment: .leading, spacing: 8) {
            Text(title)
                .ily2aFont(20, weight: .bold)
                .tracking(-0.2)
                .accessibilityAddTraits(.isHeader)
                // Clear of the cross.
                .padding(.trailing, 48)
            if let description {
                Text(description).ily2aFont(14).foregroundStyle(theme.mutedForeground)
            }
        }
    }

    private var closeButton: some View {
        Button { isPresented = false } label: {
            CloseGlyph()
                .stroke(theme.mutedForeground, style: StrokeStyle(lineWidth: 1.25, lineCap: .round))
                .frame(width: 20, height: 20)
                .frame(width: 44, height: 44)
                .contentShape(Rectangle())
        }
        .accessibilityLabel(Text("Close"))
        // The cross itself lines up with the title, and with the edge of what's under it.
        .padding(.top, isSheet ? 26 : 14)
        .padding(.trailing, 8)
    }
}

/// Hugeicons' cancel-01, on its 24pt grid.
private nonisolated struct CloseGlyph: Shape {
    func path(in rect: CGRect) -> Path {
        let near = rect.width * 5 / 24
        let far = rect.width * 19 / 24
        var path = Path()
        path.move(to: CGPoint(x: far, y: near))
        path.addLine(to: CGPoint(x: near, y: far))
        path.move(to: CGPoint(x: near, y: near))
        path.addLine(to: CGPoint(x: far, y: far))
        return path
    }
}
