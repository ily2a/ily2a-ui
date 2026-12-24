import SwiftUI

/// The Button page's examples, word for word, only to see that they build.
private struct ButtonDocExamples: View {
    @State private var isSending = false

    private func send() {}
    private func send() async {}
    private func save() async {}

    var body: some View {
        VStack {
            Button("Primary") {}.buttonStyle(.ily2a)
            Button("Dark") {}.buttonStyle(.ily2a(.dark))
            Button("CTA") {}.buttonStyle(.ily2a(.cta))
            Button("Glass") {}.buttonStyle(.ily2a(.glass))
            Button("Surface") {}.buttonStyle(.ily2a(.surface))
            Button("Delete") {}.buttonStyle(.ily2a(.destructive))
            Button("Ghost") {}.buttonStyle(.ily2a(.ghost))
        }
        VStack {
            Button("Small") {}.buttonStyle(.ily2a(size: .sm))
            Button("Default") {}.buttonStyle(.ily2a)
            Button("Large") {}.buttonStyle(.ily2a(size: .lg))

            Button("Close", systemImage: "xmark") {}
                .labelStyle(.iconOnly)
                .buttonStyle(.ily2a(.ghost, size: .icon))

            Button("Continue") {}
                .buttonStyle(.ily2a)
                .environment(\.ily2aFullWidth, true)
        }
        VStack {
            TaskButton("Send message") { await send() }
                .buttonStyle(.ily2a(size: .lg))

            TaskButton("Save") { await save() }
                .buttonStyle(.ily2a)

            Button("Send") { send() }
                .buttonStyle(.ily2a)
                .ily2aLoading(isSending)
        }
        Text("Hi")
            .ily2aTheme(Ily2aTheme(primary: .orange, primaryForeground: .black))
    }
}

/// The Copy button's part of the Button page, and the theme's on Theming.
private struct MoreDocExamples: View {
    var body: some View {
        VStack {
            CopyButton("Copy the link", text: "https://ui.ily2a.net")
            CopyButton("Copy the address", text: "https://ui.ily2a.net", iconOnly: true)
        }
        .ily2aTheme(Ily2aTheme(primary: .orange, primaryForeground: .black, radius: 12))
    }
}
