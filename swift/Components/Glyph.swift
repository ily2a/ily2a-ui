import SwiftUI

/// An icon from its SVG path, on a 24pt grid: `Glyph("M19 5L5 19M5 5L19 19").icon(20)`.
/// It reads absolute commands: M, L, H, V, C, and Z. Being a Shape, it can be trimmed, so it can draw itself on.
nonisolated struct Glyph: Shape {
    private let drawing: Path

    init(_ parts: String...) { drawing = Self.read(parts.joined(separator: " ")) }

    /// Not mirrored where the reading goes from the right: a tick, a clock, and a file look the same there.
    /// An arrow that points along the words does turn, with `.flipsForRightToLeftLayoutDirection(true)` on its icon.
    var layoutDirectionBehavior: LayoutDirectionBehavior { .fixed }

    func path(in rect: CGRect) -> Path {
        drawing.applying(CGAffineTransform(translationX: rect.minX, y: rect.minY).scaledBy(x: rect.width / 24, y: rect.height / 24))
    }

    /// Stroked in the colour of the text around it. VoiceOver skips it: name the button, not the picture.
    @MainActor func icon(_ size: CGFloat, weight: CGFloat = 1.5) -> some View {
        stroke(style: StrokeStyle(lineWidth: weight * size / 24, lineCap: .round, lineJoin: .round))
            .frame(width: size, height: size)
            .accessibilityHidden(true)
    }

    private static func read(_ text: String) -> Path {
        var tokens: [String] = []
        var number = ""
        func close() {
            if !number.isEmpty { tokens.append(number) }
            number = ""
        }
        for character in text {
            if character.isLetter {
                close()
                tokens.append(String(character))
            } else if character == " " || character == "," {
                close()
            } else {
                if character == "-" { close() }
                number.append(character)
            }
        }
        close()

        var path = Path()
        var at = CGPoint.zero
        var index = 0
        var command = "M"
        func next() -> CGFloat {
            defer { index += 1 }
            return index < tokens.count ? CGFloat(Double(tokens[index]) ?? 0) : 0
        }
        func point() -> CGPoint {
            let x = next()
            return CGPoint(x: x, y: next())
        }
        while index < tokens.count {
            if tokens[index].first?.isLetter == true {
                command = tokens[index]
                index += 1
            }
            switch command {
            case "M":
                at = point()
                path.move(to: at)
                // More points after a move are lines.
                command = "L"
            case "L":
                at = point()
                path.addLine(to: at)
            case "H":
                at.x = next()
                path.addLine(to: at)
            case "V":
                at.y = next()
                path.addLine(to: at)
            case "C":
                let first = point(), second = point()
                at = point()
                path.addCurve(to: at, control1: first, control2: second)
            case "Z":
                path.closeSubpath()
                at = path.currentPoint ?? at
            default:
                index += 1
            }
        }
        return path
    }
}

/// The Hugeicons that more than one component uses.
nonisolated extension Glyph {
    static var close: Glyph { Glyph("M19 5L5 19M5 5L19 19") }
    /// tick-02, a third bigger about its centre.
    static var tick: Glyph { Glyph("M2.667 14.667L7.333 19.333L21.333 4.667") }
    static var down: Glyph { Glyph("M6 9L12 15L18 9") }
    static var left: Glyph { Glyph("M15 6L9 12L15 18") }
    static var right: Glyph { Glyph("M9 6L15 12L9 18") }
    static var plus: Glyph { Glyph("M12 4V20M20 12H4") }
    static var minus: Glyph { Glyph("M20 12L4 12") }
    static var info: Glyph {
        Glyph("M22 12C22 17.5228 17.5228 22 12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12Z M12 16V12 M12 8.35V8.15")
    }
    static var warning: Glyph {
        Glyph(
            "M13.9248 21H10.0752C5.44476 21 3.12955 21 2.27636 19.4939C1.42317 17.9879 2.60736 15.9914 4.97574 11.9985L6.90057 8.75333C9.17559 4.91778 10.3131 3 12 3C13.6869 3 14.8244 4.91777 17.0994 8.75332L19.0243 11.9985C21.3926 15.9914 22.5768 17.9879 21.7236 19.4939C20.8704 21 18.5552 21 13.9248 21Z",
            "M12 9V13 M12 16.9V17.1"
        )
    }
}
