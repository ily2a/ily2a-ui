import Foundation

/// One line of a change.
nonisolated struct DiffLine: Equatable, Sendable {
    nonisolated enum Kind: Sendable {
        case same, added, removed
    }

    let kind: Kind
    let text: String
    /// Its number: in the old file for a removed line, in the new one for the rest.
    let number: Int
    /// The part that changed, in characters, when the line was edited rather than replaced.
    var changed: Range<Int>?

    init(_ kind: Kind, _ text: String, number: Int) {
        self.kind = kind
        self.text = text
        self.number = number
    }
}

/// Lines in a row.
nonisolated struct DiffHunk: Equatable, Sendable {
    /// How many unchanged lines a patch left out above it.
    var before = 0
    var lines: [DiffLine] = []
}

/// What changed, from two versions of a file or from a patch.
nonisolated struct DiffReading: Equatable, Sendable {
    /// The patch's own name for the file.
    var file: String?
    var hunks: [DiffHunk] = []

    /// Every line of both versions, in order, with the old ones over the new ones where they differ.
    init(before: String, after: String) {
        hunks = [DiffHunk(lines: Self.lines(before, after))]
    }

    /// Reads one file's patch, as git writes it. A model can miscount the lines in a header, so no line is dropped for being one too many.
    init(patch: String) {
        var removed: String?
        var started = false
        var (x, y, leftX, leftY) = (0, 0, 0, 0)
        let all = Self.split(patch)
        reading: for (index, line) in all.enumerated() {
            let inside = !hunks.isEmpty
            let last = hunks.count - 1
            let counted = leftX > 0 || leftY > 0
            // Every line of a file starts with a space, a + or a -, so this is always a header.
            if let head = Self.header(line) {
                (leftX, leftY) = (head.old.count, head.new.count)
                // A side with no lines names the line before it.
                let nextX = leftX == 0 ? head.old.start + 1 : head.old.start
                let nextY = leftY == 0 ? head.new.start + 1 : head.new.start
                hunks.append(DiffHunk(before: max(0, nextY - 1 - y)))
                (x, y) = (nextX - 1, nextY - 1)
            } else if Self.starts(line, "diff --git ") {
                // The next file's: this reads one.
                if started || inside { break reading }
                started = true
                // A rename or a picture has no other line with its name.
                if let name = line.range(of: " b/", options: .literal), name.upperBound < line.endIndex { file = String(line[name.upperBound...]) }
            } else if !inside {
                if Self.starts(line, "--- ") { removed = Self.rest(line, 4) }
                if Self.starts(line, "+++ ") {
                    let added = Self.rest(line, 4)
                    file = (added == "/dev/null" ? removed : added).map(Self.name)
                }
            } else if !counted, line == "-- " || (Self.starts(line, "--- ") && Self.starts(all, index + 1, "+++ ") && Self.starts(all, index + 2, "@@ ")) {
                // An emailed patch's signature, or the next file's without git's own line.
                break reading
            } else if Self.starts(line, "-") {
                x += 1
                hunks[last].lines.append(DiffLine(.removed, Self.rest(line, 1), number: x))
                leftX -= 1
            } else if Self.starts(line, "+") {
                y += 1
                hunks[last].lines.append(DiffLine(.added, Self.rest(line, 1), number: y))
                leftY -= 1
            } else if !Self.starts(line, "\\"), counted || Self.starts(line, " ") {
                x += 1
                y += 1
                hunks[last].lines.append(DiffLine(.same, Self.starts(line, " ") ? Self.rest(line, 1) : line, number: y))
                leftX -= 1
                leftY -= 1
            }
        }
        for index in hunks.indices { Self.mark(&hunks[index].lines) }
    }

    // MARK: Reading a patch

    // By the bytes, never by Swift's characters: an accent of its own after a "-" joins it into another character, and that line would be missed.
    private static func starts(_ line: String, _ mark: String) -> Bool { line.utf8.starts(with: mark.utf8) }
    private static func starts(_ lines: [String], _ index: Int, _ mark: String) -> Bool { lines.indices.contains(index) && starts(lines[index], mark) }
    private static func rest(_ line: String, _ count: Int) -> String { String(line.unicodeScalars.dropFirst(count)) }

    private static func name(_ path: String) -> String {
        let own = starts(path, "a/") || starts(path, "b/") ? rest(path, 2) : path
        return String(own.prefix { $0 != "\t" })
    }

    private typealias Side = (start: Int, count: Int)

    /// "@@ -10,3 +10,4 @@", and whatever git writes after it.
    private static func header(_ line: String) -> (old: Side, new: Side)? {
        var left = Substring(line).utf8
        func take(_ mark: String) -> Bool {
            guard left.starts(with: mark.utf8) else { return false }
            left = left.dropFirst(mark.utf8.count)
            return true
        }
        func number() -> Int? {
            let digits = left.prefix { (48...57).contains($0) }
            guard !digits.isEmpty else { return nil }
            left = left.dropFirst(digits.count)
            // Nobody's file is longer, and a number that's too big would stop the app.
            return digits.reduce(0) { min(1_000_000_000, $0 * 10 + Int($1) - 48) }
        }
        func side() -> Side? {
            guard let start = number() else { return nil }
            guard take(",") else { return (start, 1) }
            return number().map { (start, $0) }
        }
        guard take("@@ -"), let old = side(), take(" +"), let new = side(), take(" @@") else { return nil }
        return (old, new)
    }

    // MARK: Comparing two versions

    // Past this many changes, finding the shortest diff costs more than it tells: what's left counts as replaced.
    private static let mostChanges = 1500

    static func split(_ text: String) -> [String] {
        // A Windows line end is one character in Swift.
        var lines = text.split(omittingEmptySubsequences: false) { $0 == "\n" || $0 == "\r\n" }.map(String.init)
        if lines.last?.isEmpty == true { lines.removeLast() }
        return lines
    }

    private static func lines(_ before: String, _ after: String) -> [DiffLine] {
        let old = split(before), new = split(after)
        // A number for each different line, by its bytes: Swift calls two ways of writing é equal, and a change between them has to show.
        var numbers: [[UInt8]: Int] = [:]
        func numbered(_ lines: [String]) -> [Int] {
            lines.map { line in
                let bytes = Array(line.utf8)
                if let number = numbers[bytes] { return number }
                numbers[bytes] = numbers.count
                return numbers.count - 1
            }
        }
        let a = numbered(old), b = numbered(new)
        // Most of a file is the same at both ends: only the middle needs work.
        var start = 0
        while start < a.count, start < b.count, a[start] == b[start] { start += 1 }
        var end = 0
        while end < a.count - start, end < b.count - start, a[a.count - 1 - end] == b[b.count - 1 - end] { end += 1 }
        let middle = common(Array(a[start..<a.count - end]), Array(b[start..<b.count - end]))

        var lines: [DiffLine] = []
        var x = 0, y = 0
        func upTo(_ nextX: Int, _ nextY: Int) {
            while x < nextX {
                x += 1
                lines.append(DiffLine(.removed, old[x - 1], number: x))
            }
            while y < nextY {
                y += 1
                lines.append(DiffLine(.added, new[y - 1], number: y))
            }
        }
        func same() {
            x += 1
            y += 1
            lines.append(DiffLine(.same, new[y - 1], number: y))
        }
        while x < start { same() }
        for pair in middle {
            upTo(start + pair.x, start + pair.y)
            same()
        }
        upTo(a.count - end, b.count - end)
        while y < b.count { same() }
        mark(&lines)
        return lines
    }

    /// Which lines of each side stay, as pairs of indexes. Myers' shortest edit script.
    private static func common(_ a: [Int], _ b: [Int]) -> [(x: Int, y: Int)] {
        let most = min(a.count + b.count, mostChanges)
        let middle = most + 1
        var trail: [[Int32]] = []
        var reach = [Int32](repeating: 0, count: 2 * most + 3)
        for changes in 0...most {
            trail.append(Array(reach[(middle - changes - 1)..<(middle + changes + 2)]))
            for k in stride(from: -changes, through: changes, by: 2) {
                let down = k == -changes || (k != changes && reach[middle + k - 1] < reach[middle + k + 1])
                var x = down ? Int(reach[middle + k + 1]) : Int(reach[middle + k - 1]) + 1
                while x < a.count, x - k < b.count, a[x] == b[x - k] { x += 1 }
                reach[middle + k] = Int32(x)
                if x >= a.count, x - k >= b.count { return walkBack(trail, a.count, b.count) }
            }
        }
        return []
    }

    private static func walkBack(_ trail: [[Int32]], _ endX: Int, _ endY: Int) -> [(x: Int, y: Int)] {
        var (x, y) = (endX, endY)
        var pairs: [(x: Int, y: Int)] = []
        for changes in trail.indices.reversed() {
            let reach = trail[changes]
            func at(_ k: Int) -> Int { Int(reach[k + changes + 1]) }
            let k = x - y
            let from = k == -changes || (k != changes && at(k - 1) < at(k + 1)) ? k + 1 : k - 1
            let fromX = changes == 0 ? 0 : at(from)
            let fromY = changes == 0 ? 0 : fromX - from
            while x > fromX, y > fromY {
                x -= 1
                y -= 1
                pairs.append((x, y))
            }
            (x, y) = (fromX, fromY)
        }
        return pairs.reversed()
    }

    // MARK: Inside a line

    /// Marks what changed inside the lines of a block that has as many old lines as new ones.
    private static func mark(_ lines: inout [DiffLine]) {
        var at = 0
        while at < lines.count {
            guard lines[at].kind != .same else {
                at += 1
                continue
            }
            let start = at
            while at < lines.count, lines[at].kind != .same { at += 1 }
            let removed = (start..<at).filter { lines[$0].kind == .removed }
            let added = (start..<at).filter { lines[$0].kind == .added }
            guard removed.count == added.count else { continue }
            for (old, new) in zip(removed, added) {
                guard let both = edited(lines[old].text, lines[new].text) else { continue }
                if !both.old.isEmpty { lines[old].changed = both.old }
                if !both.new.isEmpty { lines[new].changed = both.new }
            }
        }
    }

    /// Where two versions of a line differ, to the nearest word. Nothing if they have too little in common.
    private static func edited(_ old: String, _ new: String) -> (old: Range<Int>, new: Range<Int>)? {
        let a = Array(old), b = Array(new)
        let short = min(a.count, b.count)
        func same(_ one: Character, _ other: Character) -> Bool { one.unicodeScalars.elementsEqual(other.unicodeScalars) }
        func letter(_ line: [Character], _ at: Int) -> Bool { line.indices.contains(at) && (line[at].isLetter || line[at].isNumber || line[at] == "_") }
        var start = 0
        while start < short, same(a[start], b[start]) { start += 1 }
        while start > 0, letter(a, start - 1), letter(a, start) || letter(b, start) { start -= 1 }
        var end = 0
        while end < short - start, same(a[a.count - 1 - end], b[b.count - 1 - end]) { end += 1 }
        while end > 0, letter(a, a.count - end), letter(a, a.count - end - 1) || letter(b, b.count - end - 1) { end -= 1 }
        let kept = trimmed(Array(a[..<start] + a[(a.count - end)...]))
        guard kept * 3 >= max(trimmed(a), trimmed(b)) else { return nil }
        return (start..<(a.count - end), start..<(b.count - end))
    }

    /// How long it is without the spaces round it.
    private static func trimmed(_ line: [Character]) -> Int {
        guard let first = line.firstIndex(where: { !$0.isWhitespace }), let last = line.lastIndex(where: { !$0.isWhitespace }) else { return 0 }
        return last - first + 1
    }
}
