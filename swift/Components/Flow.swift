import SwiftUI

/// Views side by side that go on to the next line when there's no room, like words.
nonisolated struct Flow: Layout {
    var spacing: CGFloat = 8
    /// The last view takes what's left of its line, down to this width. A text field at the end of some tags.
    var lastFills: CGFloat?

    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        let rows = rows(in: proposal.width ?? .infinity, subviews)
        let width = rows.map { $0.last.map { $0.x + $0.size.width } ?? 0 }.max() ?? 0
        return CGSize(width: lastFills == nil ? width : proposal.width ?? width, height: rows.last?.last.map { $0.y + rowHeight(rows.last ?? []) } ?? 0)
    }

    func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        for row in rows(in: bounds.width, subviews) {
            let height = rowHeight(row)
            for item in row {
                subviews[item.index].place(
                    at: CGPoint(x: bounds.minX + item.x, y: bounds.minY + item.y + (height - item.size.height) / 2),
                    proposal: ProposedViewSize(item.size)
                )
            }
        }
    }

    private struct Item {
        let index: Int
        let x: CGFloat
        let y: CGFloat
        let size: CGSize
    }

    private func rowHeight(_ row: [Item]) -> CGFloat { row.map(\.size.height).max() ?? 0 }

    private func rows(in width: CGFloat, _ subviews: Subviews) -> [[Item]] {
        var rows: [[Item]] = []
        var row: [Item] = []
        var x: CGFloat = 0
        var y: CGFloat = 0
        for index in subviews.indices {
            var size = subviews[index].sizeThatFits(.unspecified)
            let fills = lastFills != nil && index == subviews.count - 1
            if fills { size.width = min(lastFills ?? 0, width) }
            // Wider than the whole line, it gets the line, and wraps or shortens in it.
            if size.width > width { size = subviews[index].sizeThatFits(ProposedViewSize(width: width, height: nil)) }
            if !row.isEmpty, x + size.width > width {
                y += rowHeight(row) + spacing
                rows.append(row)
                (row, x) = ([], 0)
            }
            if fills, width.isFinite {
                size = CGSize(width: width - x, height: subviews[index].sizeThatFits(ProposedViewSize(width: width - x, height: nil)).height)
            }
            row.append(Item(index: index, x: x, y: y, size: size))
            x += size.width + spacing
        }
        if !row.isEmpty { rows.append(row) }
        return rows
    }
}
