// Temporary: the Image zoom as it is, and with a fix.
import SwiftUI

/// A picture that opens full screen when you press it, and flies back when you close it. Open, you can pinch it or tap
/// it twice to look closer, and drag it away to close. Give it a frame: it fills it.
struct ZoomProbe: View {
    @Environment(\.ily2aTheme) private var theme
    @State private var frame = CGRect.zero
    @State private var isOpen = false
    @State private var covered = false
    /// The bigger file, once it's here.
    @State private var sharp: UIImage?

    private let image: UIImage
    private let zoomURL: URL?
    private let label: String
    private let caption: LocalizedStringKey?
    private let radius: CGFloat?

    /// - Parameters:
    ///   - label: What's in the picture, for VoiceOver.
    ///   - zoomURL: A bigger file to show full screen. It loads when the picture opens, and fades in over the small one.
    ///   - caption: A line under the picture, full screen.
    ///   - radius: The small picture's corners. The theme's, unless you give one.
    init(_ image: UIImage, label: String, zoomURL: URL? = nil, caption: LocalizedStringKey? = nil, radius: CGFloat? = nil) {
        self.image = image
        self.zoomURL = zoomURL
        self.label = label
        self.caption = caption
        self.radius = radius
    }

    var body: some View {
        let corner = radius ?? theme.radius * 1.5
        Button {
            isOpen = true
            cover(true)
        } label: {
            // The colour takes the frame, so a tall picture never reaches past it.
            Color.clear
                .overlay { Image(uiImage: image).resizable().scaledToFill() }
                .clipShape(RoundedRectangle(cornerRadius: corner))
                .contentShape(RoundedRectangle(cornerRadius: corner))
                // It leaves its place while it's full screen, and comes back once it has landed.
                .opacity(covered ? 0 : 1)
        }
        .buttonStyle(.plain)
        .onGeometryChange(for: CGRect.self) { $0.frame(in: .global) } action: { frame = $0 }
        .accessibilityElement()
        .accessibilityLabel(Text(verbatim: label))
        .accessibilityHint(Text("Opens it full screen"))
        .accessibilityAddTraits([.isImage, .isButton])
        .onChange(of: zoomURL) { sharp = nil }
        .fullScreenCover(isPresented: $covered) {
            ZoomedImage(image: image, zoomURL: zoomURL, sharp: $sharp, label: label, caption: caption, from: frame, corner: corner, isOpen: $isOpen) { cover(false) }
                .presentationBackground(.clear)
        }
    }

    private func cover(_ on: Bool) {
        var transaction = Transaction()
        transaction.disablesAnimations = true
        withTransaction(transaction) { covered = on }
    }
}

private struct ZoomedImage: View {
    @Environment(\.ily2aTheme) private var theme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.accessibilityReduceTransparency) private var reduceTransparency
    @State private var shown = false
    @State private var scale: CGFloat = 1
    @State private var pan = CGSize.zero
    @State private var drag = CGSize.zero
    @GestureState private var pinch: CGFloat = 1
    @Environment(\.layoutDirection) private var direction

    let image: UIImage
    let zoomURL: URL?
    @Binding var sharp: UIImage?
    let label: String
    let caption: LocalizedStringKey?
    /// Where the small picture is on the screen.
    let from: CGRect
    let corner: CGFloat
    @Binding var isOpen: Bool
    let left: () -> Void

    var body: some View {
        GeometryReader { screen in
            let origin = screen.frame(in: .global).origin
            let fit = fitted(in: CGSize(width: screen.size.width - 32, height: screen.size.height - 32 - (caption == nil ? 0 : 64)))
            let still = reduceMotion || shown
            let size = still ? fit : from.size
            let middle = still
                ? CGPoint(x: screen.size.width / 2, y: screen.size.height / 2 - (caption == nil ? 0 : 32))
                : CGPoint(x: from.midX - origin.x, y: from.midY - origin.y)
            // Dragged away, the page shows through more and more.
            let away = min(1, abs(drag.height) / 400)
            Group {
                if reduceTransparency { theme.background } else { Rectangle().fill(.ultraThinMaterial).overlay(theme.surfaceBlur).followsIly2aTheme() }
            }
            .ignoresSafeArea()
            .opacity(shown ? 1 - away * 0.6 : 0)
            .onTapGesture { isOpen = false }
            .accessibilityHidden(true)

            Image(uiImage: image)
                .resizable()
                .scaledToFill()
                .overlay { if let sharp { Image(uiImage: sharp).resizable().scaledToFill().transition(.opacity) } }
                .frame(width: size.width, height: size.height)
                .clipShape(RoundedRectangle(cornerRadius: still ? 0 : corner))
                .scaleEffect(scale * pinch * (1 - away * 0.15))
                .offset(x: pan.width + drag.width, y: pan.height + drag.height)
                .position(middle)
                .opacity(reduceMotion && !shown ? 0 : 1)
                .gesture(closer(fit))
                .simultaneousGesture(move(fit))
                .onTapGesture(count: 2) {
                    withAnimation(reduceMotion ? nil : .timingCurve(0.23, 1, 0.32, 1, duration: 0.3)) {
                        scale = scale > 1 ? 1 : 2.5
                        pan = .zero
                    }
                }
                .accessibilityElement()
                .accessibilityLabel(Text(verbatim: label))
                .accessibilityAddTraits(.isImage)
                .accessibilityZoomAction { zoom in
                    scale = min(4, max(1, scale * (zoom.direction == .zoomIn ? 1.5 : 1 / 1.5)))
                    if scale == 1 { pan = .zero }
                }

            if let caption {
                Text(caption)
                    .ily2aFont(14)
                    .foregroundStyle(theme.mutedForeground)
                    .multilineTextAlignment(.center)
                    .padding(.horizontal, 24)
                    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .bottom)
                    .padding(.bottom, 24)
                    .opacity(shown && scale == 1 ? 1 - away : 0)
                    .allowsHitTesting(false)
            }
        }
        .environment(\.layoutDirection, UserDefaults.standard.bool(forKey: "fixed") ? .leftToRight : direction)
        .overlay(alignment: .topTrailing) {
            Button { isOpen = false } label: { Glyph.close.icon(20) }
                .buttonStyle(.ily2a(.glass, size: .icon))
                .accessibilityLabel(Text("Close"))
                .padding(12)
                .opacity(shown ? 1 : 0)
        }
        .accessibilityAction(.escape) { isOpen = false }
        .task { await load() }
        // Held where it flies from, to be looked at.
        .onAppear { if !UserDefaults.standard.bool(forKey: "held") { withAnimation(.timingCurve(0.23, 1, 0.32, 1, duration: 0.3)) { shown = true } } }
        .onChange(of: isOpen) { _, open in
            // It flies back from where it was let go, and quicker than it came.
            withAnimation(.timingCurve(0.23, 1, 0.32, 1, duration: open ? 0.3 : 0.2)) {
                shown = open
                if !open { (scale, pan, drag) = (1, .zero, .zero) }
            } completion: {
                if !isOpen { left() }
            }
        }
    }

    /// Closed before it's here, it's left for the next time.
    private func load() async {
        guard sharp == nil, let zoomURL, let (data, _) = try? await URLSession.shared.data(from: zoomURL) else { return }
        guard let bigger = await UIImage(data: data)?.byPreparingForDisplay(), !Task.isCancelled else { return }
        withAnimation(reduceMotion ? nil : .easeOut(duration: 0.3)) { sharp = bigger }
    }

    /// As big as the screen allows, in the picture's own shape.
    private func fitted(in room: CGSize) -> CGSize {
        guard image.size.width > 0, image.size.height > 0 else { return room }
        let by = min(room.width / image.size.width, room.height / image.size.height)
        return CGSize(width: image.size.width * by, height: image.size.height * by)
    }

    private func closer(_ fit: CGSize) -> some Gesture {
        MagnifyGesture()
            .updating($pinch) { value, pinch, _ in pinch = value.magnification }
            .onEnded { value in
                scale *= value.magnification
                withAnimation(.timingCurve(0.23, 1, 0.32, 1, duration: 0.2)) {
                    scale = min(4, max(1, scale))
                    pan = kept(pan, fit)
                }
            }
    }

    private func move(_ fit: CGSize) -> some Gesture {
        DragGesture()
            .onChanged { drag = $0.translation }
            .onEnded { value in
                if scale > 1 {
                    pan = CGSize(width: pan.width + value.translation.width, height: pan.height + value.translation.height)
                    drag = .zero
                    withAnimation(.timingCurve(0.23, 1, 0.32, 1, duration: 0.2)) { pan = kept(pan, fit) }
                } else if abs(value.predictedEndTranslation.height) > 200 {
                    isOpen = false
                } else {
                    withAnimation(.timingCurve(0.23, 1, 0.32, 1, duration: 0.2)) { drag = .zero }
                }
            }
    }

    /// Never past its own edges.
    private func kept(_ pan: CGSize, _ fit: CGSize) -> CGSize {
        let x = fit.width * (scale - 1) / 2, y = fit.height * (scale - 1) / 2
        return CGSize(width: min(x, max(-x, pan.width)), height: min(y, max(-y, pan.height)))
    }
}
