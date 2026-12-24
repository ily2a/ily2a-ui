import SwiftUI

// Temporary: a file picked in Files (`-clip files`), and how things stand and move in a language that reads from the right
// (`-clip facts` and `-clip places`).

struct ThreeClipStage: View {
    @Environment(\.ily2aTheme) private var theme
    @State private var role: String?
    @State private var read = "Nothing read"
    let clip: String

    var body: some View {
        VStack(alignment: .leading, spacing: 24) {
            if clip == "facts" {
                // Where a GeometryReader puts what's in it, and which way an offset and a position go.
                GeometryReader { _ in Bar(name: "plain") }.frame(height: 20)
                GeometryReader { _ in Bar(name: "offset").offset(x: 30) }.frame(height: 20)
                GeometryReader { _ in Bar(name: "position").position(x: 50, y: 10) }.frame(height: 20)
                Dragged()
            } else if clip == "files" {
                FileUpload("One file") { file, report in
                    // What an app does with it: reading works only while it's allowed to.
                    let size = try Data(contentsOf: file).count
                    for part in 1...4 {
                        try await Task.sleep(for: .milliseconds(200))
                        report(Double(part) / 4)
                    }
                    read = "Read \(size) bytes"
                }
                Text(verbatim: read).ily2aFont(16)
            } else {
                HStack(spacing: 16) {
                    SelectProbe("Role", selection: $role, options: ["Designer", "Engineer"])
                    Text(verbatim: "Beside it").ily2aFont(16).frame(width: 140)
                }
                ZoomProbe(photo, label: "Small hills").frame(width: 96, height: 96)
            }
            Spacer()
        }
        .padding(20)
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        .background(theme.background)
        .foregroundStyle(theme.foreground)
        // One to find under On My iPhone, in this app's folder.
        .task { try? Data(count: 5_000).write(to: URL.documentsDirectory.appending(path: "Contract.pdf")) }
    }
}

private struct Bar: View {
    let name: String

    var body: some View {
        Color.red.frame(width: 40, height: 20).accessibilityElement().accessibilityLabel(Text(verbatim: name))
    }
}

/// It stays where it's left, so it says whether it followed the finger.
private struct Dragged: View {
    @State private var moved: CGFloat = 0

    var body: some View {
        Color.blue
            .frame(width: 60, height: 60)
            .accessibilityElement()
            .accessibilityLabel(Text(verbatim: "dragged"))
            .offset(x: moved)
            .gesture(DragGesture(minimumDistance: 1).onChanged { moved = $0.translation.width })
            .frame(maxWidth: .infinity)
    }
}
