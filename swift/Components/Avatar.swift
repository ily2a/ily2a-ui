import SwiftUI

/// Somebody's picture, or their initials until it loads.
struct Avatar: View {
    /// 36, 44 or 56pt. In a group, the group's.
    enum Size {
        case sm, `default`, lg

        fileprivate var side: CGFloat { self == .sm ? 36 : self == .default ? 44 : 56 }
        fileprivate var font: CGFloat { self == .sm ? 12 : self == .default ? 14 : 16 }
    }

    @Environment(\.avatarSize) private var groupSize

    private let name: String
    private let url: URL?
    private let image: Image?
    private let size: Size

    /// - Parameter name: Whose it is, for VoiceOver and the initials. Written right beside it? Add `.accessibilityHidden(true)`.
    init(_ name: String, url: URL? = nil, size: Size = .default) {
        self.name = name
        self.url = url
        self.image = nil
        self.size = size
    }

    /// With a picture that's already in the app.
    init(_ name: String, image: Image, size: Size = .default) {
        self.name = name
        self.url = nil
        self.image = image
        self.size = size
    }

    var body: some View {
        AvatarFace(size: groupSize ?? size) {
            if let image {
                image.resizable().scaledToFill()
            } else if let url {
                AsyncImage(url: url) { phase in
                    if let image = phase.image { image.resizable().scaledToFill() } else { initials }
                }
            } else {
                initials
            }
        }
        .accessibilityElement()
        .accessibilityLabel(Text(verbatim: name))
        .accessibilityAddTraits(.isImage)
    }

    private var initials: some View { Text(verbatim: Self.initials(name)) }

    /// "Ada King Lovelace" gives AL.
    nonisolated static func initials(_ name: String) -> String {
        let words = name.split(whereSeparator: \.isWhitespace)
        let ends = words.count > 1 ? [words[0], words[words.count - 1]] : Array(words)
        return ends.compactMap(\.first).map(String.init).joined().uppercased()
    }
}

private struct AvatarFace<Content: View>: View {
    @Environment(\.ily2aTheme) private var theme

    let size: Avatar.Size
    @ViewBuilder let content: Content

    var body: some View {
        content
            .ily2aFont(size.font, weight: .medium)
            // The face keeps its size, so with very large text the initials stay inside it.
            .dynamicTypeSize(...DynamicTypeSize.xxLarge)
            .monospacedDigit()
            .lineLimit(1)
            .foregroundStyle(theme.foreground)
            .frame(width: size.side, height: size.side)
            .background(theme.quietFill)
            .clipShape(Circle())
            .overlay { Circle().strokeBorder(theme.imageOutline) }
    }
}

extension EnvironmentValues {
    @Entry fileprivate var avatarSize: Avatar.Size?
}

/// Avatars that overlap, then a number for the rest.
struct AvatarGroup<Content: View>: View {
    private let label: LocalizedStringKey
    private let max: Int
    private let size: Avatar.Size
    private let content: Content

    /// - Parameters:
    ///   - label: Names the group for VoiceOver.
    ///   - max: How many to show before the rest become a number. One left over is shown: it takes no more room than +1.
    init(_ label: LocalizedStringKey, max: Int = .max, size: Avatar.Size = .default, @ViewBuilder content: () -> Content) {
        self.label = label
        self.max = max
        self.size = size
        self.content = content()
    }

    var body: some View {
        Group(subviews: content) { faces in
            let shown = faces.count - 1 > max ? max : faces.count
            let more = faces.count - shown
            HStack(spacing: -size.side / 4) {
                ForEach(faces.prefix(shown)) { face in
                    face.mask { AvatarCut(on: more > 0 || face.id != faces.last?.id).fill(style: FillStyle(eoFill: true)) }
                }
                if more > 0 {
                    AvatarFace(size: size) { Text(verbatim: "+\(more)") }
                        .accessibilityElement()
                        .accessibilityLabel(Text("and \(more) more"))
                }
            }
        }
        .environment(\.avatarSize, size)
        .accessibilityElement(children: .contain)
        .accessibilityLabel(Text(label))
    }
}

/// Each one is cut back 2pt round the next. Nothing is painted in the gap, so it works on glass.
private nonisolated struct AvatarCut: Shape {
    let on: Bool

    func path(in rect: CGRect) -> Path {
        let whole = Path(rect)
        guard on else { return whole }
        return whole.subtracting(Path(ellipseIn: rect.offsetBy(dx: rect.width * 0.75, dy: 0).insetBy(dx: -2, dy: -2)))
    }
}
