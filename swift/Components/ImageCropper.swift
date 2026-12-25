import SwiftUI

/// Which part of a photo to keep, and how it's turned.
nonisolated struct ImageCrop: Equatable, Sendable {
    /// From 1, where the photo just covers the frame.
    var zoom: CGFloat = 1
    /// How far the photo is moved from the middle, in frame widths and heights.
    var offset = CGSize.zero
    /// Quarter turns, clockwise.
    var turns = 0
    var flipped = false
}

/// A frame that holds still, and the photo you move, pinch, turn, and flip under it.
/// `ImageCropper.crop(photo, crop, aspectRatio: 1)` cuts it when you save.
struct ImageCropper: View {
    enum Frame: Equatable {
        case circle
        /// Width over height.
        case rectangle(aspectRatio: CGFloat)

        fileprivate var ratio: CGFloat { if case .rectangle(let ratio) = self { ratio } else { 1 } }
    }

    @Environment(\.ily2aTheme) private var theme
    @Environment(\.isEnabled) private var isEnabled
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @GestureState private var pinch: CGFloat = 1
    @GestureState private var drag = CGSize.zero
    /// Keeps counting up, so a turn never spins back the long way.
    @State private var angle = 0
    @State private var size = CGSize.zero

    private let label: LocalizedStringKey
    private let image: UIImage
    @Binding private var crop: ImageCrop
    private let frame: Frame
    private let maxZoom: CGFloat

    /// - Parameter label: What VoiceOver calls it, like "Cover photo".
    init(_ label: LocalizedStringKey, image: UIImage, crop: Binding<ImageCrop>, frame: Frame = .circle, maxZoom: CGFloat = 4) {
        self.label = label
        self.image = image
        self._crop = crop
        self.frame = frame
        self.maxZoom = maxZoom
        _angle = State(initialValue: crop.wrappedValue.turns)
    }

    /// The frame, inside the box with room around it.
    private var window: CGSize {
        let room = CGSize(width: max(1, size.width - 48), height: max(1, size.height - 48))
        let width = min(room.width, room.height * frame.ratio)
        return CGSize(width: width, height: width / frame.ratio)
    }

    private var isTouched: Bool { pinch != 1 || drag != .zero }

    var body: some View {
        VStack(spacing: 8) {
            box
            // The buttons line up with the track, not with the words over it.
            HStack(alignment: .bottom, spacing: 4) {
                Ily2aSlider("Zoom", value: Binding { crop.zoom } set: { zoom(to: $0) }, in: 1...maxZoom, step: nil) {
                    $0.formatted(.percent.precision(.fractionLength(0)))
                }
                .padding(.trailing, 12)
                Button { turn() } label: { Self.turnGlyph.icon(20) }
                    .buttonStyle(.ily2a(.ghost, size: .icon))
                    .accessibilityLabel(Text("Turn"))
                Button { withAnimation(reduceMotion ? nil : .timingCurve(0.23, 1, 0.32, 1, duration: 0.3)) { crop.flipped.toggle() } } label: { Self.flipGlyph.icon(20) }
                    .buttonStyle(.ily2a(.ghost, size: .icon))
                    .accessibilityLabel(Text("Flip"))
            }
        }
        .opacity(isEnabled ? 1 : 0.5)
        .accessibilityElement(children: .contain)
        .accessibilityLabel(Text(label))
    }

    private var box: some View {
        let shape = RoundedRectangle(cornerRadius: theme.radius * 1.5)
        let base = Self.cover(image.size, turns: crop.turns, window)
        let moved = kept(offset: CGSize(width: crop.offset.width + drag.width / window.width, height: crop.offset.height + drag.height / window.height), zoom: min(maxZoom, max(1, crop.zoom * pinch)))
        let zoom = min(maxZoom, max(1, crop.zoom * pinch))
        return ZStack {
            theme.field
            Image(uiImage: image)
                .resizable()
                .frame(width: base.width, height: base.height)
                .rotationEffect(.degrees(Double(angle) * 90))
                .scaleEffect(x: crop.flipped ? -zoom : zoom, y: zoom)
                .offset(x: moved.width * window.width, y: moved.height * window.height)
            // The photo is dimmed around the frame.
            CropWindow(window: window, circle: frame == .circle)
                .fill(theme.background.opacity(0.7), style: FillStyle(eoFill: true))
            grid
            Group {
                if frame == .circle { Circle().strokeBorder(theme.foreground) } else { Rectangle().strokeBorder(theme.foreground) }
            }
            .frame(width: window.width, height: window.height)
        }
        // It follows the finger, and shows what's cut, so the side a language starts on changes nothing in it.
        .environment(\.layoutDirection, .leftToRight)
        .aspectRatio(4 / 3, contentMode: .fit)
        .onGeometryChange(for: CGSize.self) { $0.size } action: { size = $0 }
        .clipShape(shape)
        .overlay { shape.strokeBorder(theme.border) }
        .contentShape(shape)
        .gesture(move.simultaneously(with: closer))
        .accessibilityElement()
        .accessibilityLabel(Text("Crop"))
        .accessibilityHint(Text("Swipe up or down with the actions to move the photo"))
        .accessibilityAction(named: Text("Move left")) { nudge(-0.1, 0) }
        .accessibilityAction(named: Text("Move right")) { nudge(0.1, 0) }
        .accessibilityAction(named: Text("Move up")) { nudge(0, -0.1) }
        .accessibilityAction(named: Text("Move down")) { nudge(0, 0.1) }
    }

    /// Thirds, while you move it: each line grows from its middle.
    private var grid: some View {
        ZStack {
            ForEach([-1, 1], id: \.self) { side in
                Rectangle().frame(width: 1).scaleEffect(y: isTouched ? 1 : 0).offset(x: CGFloat(side) * window.width / 6)
                Rectangle().frame(height: 1).scaleEffect(x: isTouched ? 1 : 0).offset(y: CGFloat(side) * window.height / 6)
            }
        }
        .foregroundStyle(theme.foreground.opacity(0.5))
        .frame(width: window.width, height: window.height)
        .clipShape(RoundedRectangle(cornerRadius: frame == .circle ? window.width / 2 : 0))
        .animation(reduceMotion ? nil : Ily2aMotion.ease, value: isTouched)
        .allowsHitTesting(false)
    }

    // MARK: Moving

    private var move: some Gesture {
        DragGesture(minimumDistance: 2)
            .updating($drag) { value, drag, _ in drag = value.translation }
            .onEnded { nudge($0.translation.width / window.width, $0.translation.height / window.height) }
    }

    private var closer: some Gesture {
        MagnifyGesture()
            .updating($pinch) { value, pinch, _ in pinch = value.magnification }
            .onEnded { zoom(to: crop.zoom * $0.magnification) }
    }

    private func nudge(_ x: CGFloat, _ y: CGFloat) {
        crop.offset = kept(offset: CGSize(width: crop.offset.width + x, height: crop.offset.height + y), zoom: crop.zoom)
    }

    private func zoom(to next: CGFloat) {
        let zoom = min(maxZoom, max(1, next))
        // Around the middle of the frame, so what's in it stays.
        let by = zoom / crop.zoom
        crop.zoom = zoom
        crop.offset = kept(offset: CGSize(width: crop.offset.width * by, height: crop.offset.height * by), zoom: zoom)
    }

    private func turn() {
        withAnimation(reduceMotion ? nil : .interpolatingSpring(stiffness: 260, damping: 26)) {
            // Flipped, the photo is mirrored after it turns, so it turns the other way to look the same.
            angle += crop.flipped ? -1 : 1
            crop.turns = ((angle % 4) + 4) % 4
            crop.offset = kept(offset: CGSize(width: -crop.offset.height * window.height / window.width, height: crop.offset.width * window.width / window.height), zoom: crop.zoom)
        }
    }

    /// The photo always covers the frame.
    private func kept(offset: CGSize, zoom: CGFloat) -> CGSize {
        let base = Self.cover(image.size, turns: crop.turns, window)
        let seen = crop.turns % 2 == 0 ? base : CGSize(width: base.height, height: base.width)
        let x = max(0, (seen.width * zoom / window.width - 1) / 2), y = max(0, (seen.height * zoom / window.height - 1) / 2)
        return CGSize(width: min(x, max(-x, offset.width)), height: min(y, max(-y, offset.height)))
    }

    /// The photo's size, before it's turned, when it just covers the frame.
    private static func cover(_ photo: CGSize, turns: Int, _ window: CGSize) -> CGSize {
        guard photo.width > 0, photo.height > 0 else { return window }
        let seen = turns % 2 == 0 ? photo : CGSize(width: photo.height, height: photo.width)
        let by = max(window.width / seen.width, window.height / seen.height)
        return CGSize(width: photo.width * by, height: photo.height * by)
    }

    /// Cuts the photo as it shows in the frame. A circle comes out as the square around it.
    static func crop(_ image: UIImage, _ crop: ImageCrop, aspectRatio: CGFloat = 1) -> UIImage {
        let seen = crop.turns % 2 == 0 ? image.size : CGSize(width: image.size.height, height: image.size.width)
        // As many points as the photo has behind the frame, so nothing is lost.
        let width = min(seen.width, seen.height * aspectRatio) / crop.zoom
        let window = CGSize(width: width, height: width / aspectRatio)
        let base = cover(image.size, turns: crop.turns, window)
        let format = UIGraphicsImageRendererFormat()
        format.scale = image.scale
        return UIGraphicsImageRenderer(size: window, format: format).image { drawing in
            let context = drawing.cgContext
            context.translateBy(x: window.width * (0.5 + crop.offset.width), y: window.height * (0.5 + crop.offset.height))
            context.scaleBy(x: crop.flipped ? -crop.zoom : crop.zoom, y: crop.zoom)
            context.rotate(by: CGFloat(crop.turns) * .pi / 2)
            image.draw(in: CGRect(x: -base.width / 2, y: -base.height / 2, width: base.width, height: base.height))
        }
    }

    // Hugeicons' rotate-cw and image-flip-horizontal.
    private static var turnGlyph: Glyph {
        Glyph(
            "M19.9913 2V5.13219C19.9913 5.42605 19.6241 5.55908 19.436 5.33333C17.6059 3.2875 14.9463 2 11.9862 2C6.46617 2 1.99132 6.47715 1.99132 12C1.99132 15.9582 4.28984 19.3793 7.6243 21",
            "M12.2583 22.0003C11.7914 22.0003 11.332 21.9691 10.8819 21.9086M21.7277 8.66699C21.8401 9.06418 21.9283 9.4656 21.9931 9.86925M21.9585 13.5383C21.8882 13.9384 21.7966 14.3345 21.6845 14.7247M20.1601 17.9966C19.9218 18.35 19.6635 18.6902 19.386 19.0149M16.5645 21.361C16.2108 21.5634 15.8426 21.7466 15.4608 21.9086"
        )
    }

    private static var flipGlyph: Glyph {
        Glyph(
            "M3.33488 14.4677L5.40887 10.5448C7.45793 6.66909 8.48246 4.73124 9.49221 5.03243C10.502 5.33363 10.502 7.57709 10.502 12.064V15.9869C10.502 17.4082 10.502 18.1189 10.1018 18.5604C9.70157 19.002 9.05748 19.002 7.76929 19.002H5.6953C3.58215 19.002 2.52557 19.002 2.13166 18.2453C1.73775 17.4886 2.27012 16.4816 3.33488 14.4677Z",
            "M20.6671 14.4677L18.5931 10.5448C16.544 6.66909 15.5195 4.73124 14.5097 5.03243C13.5 5.33363 13.5 7.57709 13.5 12.064L13.5 15.9869C13.5 17.4082 13.5 18.1189 13.9002 18.5604C14.3004 19.002 14.9445 19.002 16.2327 19.002L18.3067 19.002C20.4198 19.002 21.4764 19.002 21.8703 18.2453C22.2642 17.4886 21.7318 16.4816 20.6671 14.4677Z"
        )
    }
}

/// Everything but the frame.
private nonisolated struct CropWindow: Shape {
    let window: CGSize
    let circle: Bool

    func path(in rect: CGRect) -> Path {
        let hole = CGRect(x: rect.midX - window.width / 2, y: rect.midY - window.height / 2, width: window.width, height: window.height)
        var path = Path(rect)
        path.addPath(circle ? Path(ellipseIn: hole) : Path(hole))
        return path
    }
}
