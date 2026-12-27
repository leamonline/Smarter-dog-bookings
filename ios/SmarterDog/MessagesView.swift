import SwiftUI

struct MessagesView: View {
    var client: SalonMessengerClient?
    var nextVisit: UpcomingGroom?
    var onOpenVisit: () -> Void = {}

    /// The name customers see for the salon on this screen.
    private static let salonName = "Smarter Dog"

    @State private var messages: [AppThreadMessage] = []
    @State private var draft = ""
    @State private var failed = false
    @State private var sendFailed = false
    @State private var sending = false
    @FocusState private var composing: Bool

    var body: some View {
        NavigationStack {
            thread
                .navigationTitle("Messages")
                .navigationBarTitleDisplayMode(.inline)
                // The keyboard covers the tab bar, so give a way to close it that stays on screen.
                .toolbar {
                    if composing {
                        ToolbarItem(placement: .topBarTrailing) {
                            Button("Done") { composing = false }
                                .accessibilityHint("Closes the keyboard")
                        }
                    }
                }
        }
    }

    private var thread: some View {
        VStack(spacing: 0) {
            ReadingScroll {
                AdaptivePair(spacing: 14) {
                    VStack(spacing: 14) {
                        header
                        if let nextVisit { context(nextVisit) }
                    }
                    .padding(.horizontal, V2Space.side)
                } second: {
                    VStack(spacing: 14) {
                        if failed && messages.isEmpty {
                            Text("We couldn't load your messages. Pull to try again.")
                                .font(V2Font.meta)
                                .foregroundStyle(V2Color.inkSoft)
                        } else if messages.isEmpty {
                            empty
                        } else {
                            bubbles
                        }
                    }
                    .padding(.horizontal, V2Space.side)
                }
                .padding(.vertical, 16)
            }
            .refreshable { await load() }
            .scrollDismissesKeyboard(.interactively)
            .simultaneousGesture(TapGesture().onEnded { composing = false })
            ActionPane { composer }
        }
        .adaptiveScreen(paired: true)
        .background(V2Color.paper.ignoresSafeArea())
        .task { await load() }
        .task {
            guard let client else { return }
            for await _ in client.changes() {
                await load()
            }
        }
    }

    private var header: some View {
        VStack(spacing: 6) {
            ZStack(alignment: .bottomTrailing) {
                BrandLogo(size: 68)
                MascotBadge(name: "MascotHello", size: 34, ring: 2)
                    .rotationEffect(.degrees(8))
                    .offset(x: 8, y: 8)
            }
            Text(Self.salonName)
                .font(V2Font.threadTitle)
                .foregroundStyle(V2Color.ink)
            Text("Usually replies during salon hours")
                .font(V2Font.metaSemi)
                .foregroundStyle(V2Color.muted)
                .multilineTextAlignment(.center)
        }
        .frame(maxWidth: .infinity)
        .padding(.bottom, 8)
    }

    private func context(_ visit: UpcomingGroom) -> some View {
        Button(action: onOpenVisit) {
            HStack(spacing: 12) {
                DogPhotoView(path: visit.photoPath, initial: String(visit.dogName.prefix(1)), size: 40)
                    .clipShape(Circle())
                VStack(alignment: .leading, spacing: 2) {
                    Text("Next visit · \(visit.dateText)")
                        .font(V2Font.cardTitle)
                        .foregroundStyle(V2Color.ink)
                    Text("\(visit.slot) · \(visit.service) · \(visit.dogName)")
                        .font(V2Font.meta)
                        .foregroundStyle(V2Color.inkSoft)
                }
                Spacer(minLength: 8)
                Image(systemName: "chevron.right")
                    .foregroundStyle(V2Color.muted)
                    .accessibilityHidden(true)
            }
            .v2Card()
        }
        .buttonStyle(.plain)
        .accessibilityLabel("Next visit, \(visit.dateText)")
    }

    private var empty: some View {
        VStack(spacing: 12) {
            MascotBadge(name: "MascotHello", size: 96)
            Text("Send the salon a message about your dog or a visit.")
                .font(V2Font.body)
                .foregroundStyle(V2Color.inkSoft)
                .multilineTextAlignment(.center)
        }
        .padding(.top, 12)
    }

    private var bubbles: some View {
        VStack(spacing: 6) {
            ForEach(Array(messages.enumerated()), id: \.element.id) { index, message in
                let next = messages.indices.contains(index + 1) ? messages[index + 1] : nil
                let lastInRun = next?.isCustomer != message.isCustomer
                ChatBubble(
                    outgoing: message.isCustomer,
                    text: message.body,
                    sender: message.isCustomer ? nil : Self.salonName,
                    time: message.timeText,
                    showMeta: lastInRun
                )
                .padding(.bottom, lastInRun && next != nil ? 8 : 0)
            }
        }
    }

    private var composer: some View {
        VStack(alignment: .leading, spacing: 6) {
        HStack(spacing: 8) {
            TextField("Message \(Self.salonName)", text: $draft)
                .focused($composing)
                .font(V2Font.bodyLarge)
                .padding(.horizontal, 16)
                .frame(minHeight: 44)
                .background(V2Color.card, in: Capsule())
                .overlay(Capsule().strokeBorder(V2Color.paperLine, lineWidth: 1.5))
            Button {
                Task { await send() }
            } label: {
                Image(systemName: "arrow.up")
                    .font(.system(size: 20, weight: .semibold))
                    .foregroundStyle(V2Color.ink)
                    .frame(width: 44, height: 44)
                    .background(V2Color.actionYellow, in: Circle())
            }
            .disabled(sending || draft.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty)
            .accessibilityLabel("Send")
        }
        if sendFailed {
            Text("That message didn't send. Try again.")
                .font(V2Font.meta)
                .foregroundStyle(V2Color.inkSoft)
        }
        }
        .padding(.horizontal, V2Space.side)
        .padding(.vertical, 8)
        .background(V2Color.paper)
    }

    private func load() async {
        guard let client else {
            failed = false
            return
        }
        do {
            messages = try await client.loadThread()
            failed = false
        } catch {
            failed = true
        }
    }

    private func send() async {
        guard let client else { return }
        let text = draft.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !text.isEmpty else { return }
        sending = true
        defer { sending = false }
        do {
            try await client.send(text)
            draft = ""
            sendFailed = false
            await load()
        } catch {
            sendFailed = true
        }
    }
}

#if DEBUG
#Preview("Messages") {
    MessagesView(client: nil, nextVisit: nil)
}
#endif
