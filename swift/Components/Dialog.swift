import SwiftUI

extension View {
    /// A glass dialog: on an iPhone a sheet as tall as what's in it, that you drag down to close;
    /// on an iPad, in the middle of the screen. The footer's buttons stack when there's no room.
    func dialog<Content: View, Footer: View>(
        _ title: LocalizedStringKey,
        description: LocalizedStringKey? = nil,
        isPresented: Binding<Bool>,
        @ViewBuilder content: @escaping () -> Content,
        @ViewBuilder footer: @escaping () -> Footer
    ) -> some View {
        sheet(isPresented: isPresented) {
            DialogPanel(title: title, description: description, content: content(), footer: footer())
        }
    }
}

private struct DialogPanel<Content: View, Footer: View>: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.dismiss) private var dismiss
    @Environment(\.accessibilityReduceTransparency) private var reduceTransparency
    @Environment(\.horizontalSizeClass) private var sizeClass
    @State private var headerHeight: CGFloat = 0
    @State private var bodyHeight: CGFloat = 0
    @State private var footerHeight: CGFloat = 0
    @State private var safeArea: CGFloat = 0

    let title: LocalizedStringKey
    let description: LocalizedStringKey?
    let content: Content
    let footer: Footer

    private static var top: CGFloat { 36 }
    private static var gap: CGFloat { 20 }
    private static var inset: CGFloat { 24 }

    /// iOS floats a small sheet 8pt from the screen's edges, a little shrunk, with no setting for it.
    /// So its own background is clear, and the panel stands inside it, 20pt from the edges.
    private var margin: CGFloat { sizeClass == .compact ? 12.5 : 0 }

    private var height: CGFloat {
        // A detent leaves out the safe area, which the panel reaches into.
        max(1, Self.top + headerHeight + bodyHeight + footerHeight + Self.inset + margin - safeArea)
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            header
                .fixedSize(horizontal: false, vertical: true)
                .onGeometryChange(for: CGFloat.self) { $0.size.height } action: { headerHeight = $0 }
            // Only the middle scrolls, under a title and over buttons that stay put. The gaps
            // around it are its own, so what stands out of it, like a field's label, isn't cut.
            ScrollView {
                content
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .padding(.vertical, Self.gap)
                    .onGeometryChange(for: CGFloat.self) { $0.size.height } action: { bodyHeight = $0 }
            }
            .scrollBounceBehavior(.basedOnSize)
            .frame(maxHeight: bodyHeight)
            ViewThatFits(in: .horizontal) {
                HStack(spacing: 12) { footer }.frame(maxWidth: .infinity, alignment: .trailing)
                VStack(spacing: 12) { footer }.frame(maxWidth: .infinity)
            }
            .fixedSize(horizontal: false, vertical: true)
            .onGeometryChange(for: CGFloat.self) { $0.size.height } action: { footerHeight = $0 }
        }
        .padding(.horizontal, Self.inset)
        .padding(.top, Self.top)
        .padding(.bottom, Self.inset)
        .background { panel }
        .overlay(alignment: .topTrailing) { closeButton }
        .foregroundStyle(theme.foreground)
        .padding(.horizontal, margin)
        .padding(.bottom, margin)
        .frame(maxHeight: .infinity, alignment: .top)
        .ignoresSafeArea(.container, edges: .bottom)
        .background {
            Color.clear.onGeometryChange(for: CGFloat.self) { $0.safeAreaInsets.bottom } action: { safeArea = $0 }
        }
        .presentationDetents([.height(height)])
        .presentationDragIndicator(.visible)
        .presentationBackground(.clear)
    }

    private var header: some View {
        VStack(alignment: .leading, spacing: 8) {
            Text(title)
                .ily2aFont(20, weight: .bold)
                .tracking(-0.2)
                .accessibilityAddTraits(.isHeader)
            if let description {
                Text(description).ily2aFont(14).foregroundStyle(theme.mutedForeground)
            }
        }
        .padding(.trailing, 48)
    }

    private var closeButton: some View {
        Button { dismiss() } label: {
            CloseGlyph()
                .stroke(theme.mutedForeground, style: StrokeStyle(lineWidth: 1.25, lineCap: .round))
                .frame(width: 20, height: 20)
                .frame(width: 44, height: 44)
                .contentShape(Rectangle())
        }
        .accessibilityLabel(Text("Close"))
        // The cross itself lines up with the title, and with the edge of what's under it.
        .padding(.top, 26)
        .padding(.trailing, 8)
    }

    @ViewBuilder private var panel: some View {
        let shape = RoundedRectangle(cornerRadius: theme.radius * 1.5)
        Group {
            if reduceTransparency {
                shape.fill(theme.card)
            } else {
                Color.clear.glassEffect(.regular.tint(theme.surfaceBlur), in: shape)
            }
        }
        .overlay { shape.strokeBorder(theme.primary) }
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
