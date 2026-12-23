import SwiftUI

// Shows the components to us; nobody installs it.
// Launch arguments: `-page button` opens one page, `-tint YES` tries another app's primary,
// and `-stack YES` keeps every row stacked.
@main
struct PlaygroundApp: App {
    private let theme = UserDefaults.standard.bool(forKey: "tint")
        ? Ily2aTheme(primary: .orange, primaryForeground: .black)
        : Ily2aTheme()

    var body: some Scene {
        WindowGroup {
            Playground(page: Page(rawValue: UserDefaults.standard.string(forKey: "page") ?? ""))
                .ily2aTheme(theme)
                .tint(theme.primary)
                .preferredColorScheme(.dark)
        }
    }
}

enum Page: String, CaseIterable, Identifiable {
    case hero, button, input, toggle, dialog

    var id: Self { self }
    var title: String { rawValue.capitalized }
}

struct Playground: View {
    let page: Page?

    var body: some View {
        if let page {
            PageView(page: page)
        } else {
            NavigationStack {
                List(Page.allCases) { page in
                    NavigationLink(page.title, value: page)
                }
                .navigationTitle("ily2a/ui")
                .navigationDestination(for: Page.self) { PageView(page: $0) }
            }
        }
    }
}

struct PageView: View {
    @Environment(\.ily2aTheme) private var theme
    let page: Page

    var body: some View {
        switch page {
        case .hero: HeroPage()
        case .button: sheet { ButtonPage() }
        case .input: sheet { InputPage() }
        case .toggle: sheet { TogglePage() }
        case .dialog: DialogPage()
        }
    }

    private func sheet(@ViewBuilder _ content: () -> some View) -> some View {
        ScrollView {
            content().padding(20).frame(maxWidth: .infinity, alignment: .leading)
        }
        .foregroundStyle(theme.foreground)
        .background(theme.background)
    }
}

/// Side by side, or stacked when there's no room.
struct Row<Content: View>: View {
    @ViewBuilder let content: Content

    var body: some View {
        // Apple's audit grows the text and looks for each element again, which it can't do across a change of layout.
        if UserDefaults.standard.bool(forKey: "stack") {
            VStack(alignment: .leading, spacing: 12) { content }
        } else {
            ViewThatFits(in: .horizontal) {
                HStack(spacing: 12) { content }
                VStack(alignment: .leading, spacing: 12) { content }
            }
        }
    }
}

struct HeroPage: View {
    @Environment(\.ily2aTheme) private var theme

    var body: some View {
        // With very large text the words are taller than the screen, so they scroll over the scene.
        ScrollView {
            VStack(alignment: .leading, spacing: 24) {
                VStack(alignment: .leading, spacing: 12) {
                    Text("Components with a dark side")
                        .ily2aFont(32, weight: .bold)
                        .tracking(-0.32)
                        .accessibilityAddTraits(.isHeader)
                    Text("ily2a/ui, now in SwiftUI.")
                        .ily2aFont(16)
                        .foregroundStyle(theme.mutedForeground)
                }
                Row { actions }
            }
            .heroText()
            .padding(20)
            .frame(maxWidth: .infinity, alignment: .leading)
        }
        .scrollBounceBehavior(.basedOnSize)
        .foregroundStyle(theme.foreground)
        .eventHorizonBackground()
    }

    @ViewBuilder private var actions: some View {
        Button("Browse components") {}.buttonStyle(.ily2a(.cta))
        Button("GitHub") {}.buttonStyle(.ily2a(.glass))
    }
}

struct ButtonPage: View {
    @State private var loading = false

    var body: some View {
        VStack(alignment: .leading, spacing: 16) {
            ForEach(Ily2aButtonStyle.Variant.allCases, id: \.self) { variant in
                Row { row(variant) }
            }
            Row {
                Button("Small") {}.buttonStyle(.ily2a(size: .sm))
                Button("Default") {}.buttonStyle(.ily2a)
                Button("Large") {}.buttonStyle(.ily2a(size: .lg))
            }
            Button("Send message") {
                loading = true
                Task {
                    try? await Task.sleep(for: .seconds(3))
                    loading = false
                }
            }
            .buttonStyle(.ily2a)
            .ily2aLoading(loading)
        }
    }

    @ViewBuilder private func row(_ variant: Ily2aButtonStyle.Variant) -> some View {
        Button(String(describing: variant).capitalized) {}.buttonStyle(.ily2a(variant))
        Button("Disabled") {}.buttonStyle(.ily2a(variant)).disabled(true)
    }
}

struct InputPage: View {
    @State private var name = ""
    @State private var email = "ily@"
    @State private var city = ""

    var body: some View {
        VStack(alignment: .leading, spacing: 24) {
            Input("Name", text: $name, prompt: "Ada Lovelace", description: "As you'd like to be called.")
                .textContentType(.name)
            Input("Email", text: $email, error: email.contains(".") ? nil : "Enter a full email address.")
                .textContentType(.emailAddress)
                .keyboardType(.emailAddress)
                .textInputAutocapitalization(.never)
            Input("City", text: $city).disabled(true)
        }
    }
}

struct TogglePage: View {
    @State private var bold = true
    @State private var italic = false
    @State private var alignment: String? = "left"

    var body: some View {
        VStack(alignment: .leading, spacing: 24) {
            Row {
                Toggle(isOn: $bold) { Label("Bold", systemImage: "bold").labelStyle(.iconOnly) }
                Toggle(isOn: $italic) { Label("Italic", systemImage: "italic").labelStyle(.iconOnly) }
                Toggle("Wrap lines", isOn: $italic)
            }
            .toggleStyle(.ily2a)
            Row {
                Toggle("Small", isOn: $bold).toggleStyle(.ily2a(size: .sm))
                Toggle("Large", isOn: $bold).toggleStyle(.ily2a(size: .lg))
                Toggle("Off", isOn: .constant(false)).toggleStyle(.ily2a).disabled(true)
            }
            ToggleGroup("Text alignment", selection: $alignment) {
                Text("Left").tag("left")
                Text("Center").tag("center")
                Text("Right").tag("right")
            }
        }
    }
}

struct DialogPage: View {
    @Environment(\.ily2aTheme) private var theme
    @State private var open = false
    @State private var name = "Portfolio"

    var body: some View {
        // Over the scene, so the glass has something to bend.
        VStack {
            Button("Rename project") { open = true }.buttonStyle(.ily2a(.surface))
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .eventHorizonBackground()
        .dialog("Rename project", description: "Everyone on the team sees the new name.", isPresented: $open) {
            Input("Project name", text: $name)
        } footer: {
            Button("Cancel") { open = false }.buttonStyle(.ily2a(.surface))
            Button("Save") { open = false }.buttonStyle(.ily2a)
        }
    }
}
