import SwiftUI

/// The staff Messages page. With room, who has written takes a third of the width and the
/// chosen conversation the rest; on the narrow folded screen it is one and then the other.
///
/// What it shows and where a reply goes are decided in `StaffMessagesModel` and `StaffInbox`,
/// which follow `docs/app-inbox.md`. Sample mode is this same page on made-up messages.
struct StaffMessagesView: View {
    @State private var model: StaffMessagesModel
    @State private var isOnScreen = false
    @FocusState private var writing: Bool
    @Environment(\.openStaffTab) private var openStaffTab
    @Environment(\.scenePhase) private var scenePhase

    init(
        client: StaffMessagesClient? = SupabaseStaffMessagesClient.shared,
        clock: @escaping @Sendable () -> Date = { Date() }
    ) {
        _model = State(initialValue: StaffMessagesModel(client: client, clock: clock))
    }

    var body: some View {
        GeometryReader { space in
            // The keyboard takes height away as an inset; the posture is judged without it,
            // or the page would be rebuilt, and lose the cursor, as the keyboard opened.
            let whole = CGSize(
                width: space.size.width,
                height: space.size.height + space.safeAreaInsets.top + space.safeAreaInsets.bottom)
            let folded = CameraFrame.fits(whole, trailingInset: space.safeAreaInsets.trailing)
            // With the clock and battery down the right, Send goes in the same strip.
            let strip = space.safeAreaInsets.trailing >= 56
            Group {
                if folded {
                    foldedPage(width: space.size.width + space.safeAreaInsets.trailing)
                } else {
                    openPage(strip: strip)
                }
            }
            .overlay {
                if strip, model.openRow != nil {
                    stripSend(under: folded ? CameraFrame.batteryCentre : CameraFrame.openBatteryCentre)
                        .ignoresSafeArea()
                }
            }
            .statusBarHidden(folded)
            .toolbar(folded ? .hidden : .automatic, for: .tabBar)
        }
        .background(AppColor.surface.ignoresSafeArea())
        .task { await model.run() }
        .onAppear {
            isOnScreen = true
            model.isShowing = scenePhase == .active
        }
        .onDisappear {
            isOnScreen = false
            model.isShowing = false
        }
        .onChange(of: scenePhase) { _, phase in
            model.isShowing = isOnScreen && phase == .active
            // Changes are not followed while the phone is asleep.
            if model.isShowing { Task { await model.refresh() } }
        }
    }

    // MARK: Folded

    private func foldedPage(width: CGFloat) -> some View {
        // The column stops a short space before the clock.
        let column = width - CameraFrame.inset - CameraFrame.clockWidth / 2 - CameraFrame.gap * 2
        let titleWidth = SalonBanner.dogEdge(camera: width - CameraFrame.inset) - CameraFrame.gap * 2
        return VStack(spacing: CameraFrame.gap) {
            heading
                .frame(width: titleWidth, height: 30, alignment: .leading)
                .frame(width: column, alignment: .leading)
                .padding(.top, CameraFrame.clockCentre - 15)
            content(strip: true)
        }
        .frame(width: column)
        .padding(.leading, CameraFrame.gap)
        // Clear of the line round the screen; over the keyboard there is no line to clear.
        .padding(.bottom, writing ? CameraFrame.gap : ScreenEdgeLine.inset + CameraFrame.gap)
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        .ignoresSafeArea(.container)
        .overlay {
            ScreenEdgeLine()
                .stroke(Color(hex: StaffDiaryPalette.footYellow), lineWidth: 3)
                .ignoresSafeArea()
                .allowsHitTesting(false)
                .accessibilityHidden(true)
        }
        .overlay { menus.ignoresSafeArea() }
    }

    private var menus: some View {
        GeometryReader { screen in
            let right = screen.size.width - CameraFrame.inset
            let foot = screen.size.height - CameraFrame.inset
            SalonBanner(camera: right)
            CameraStatus(width: screen.size.width)
            VStack(spacing: 0) {
                RailButton(systemName: "list.bullet.rectangle.portrait.fill", label: "Today") {
                    openStaffTab?(.today)
                }
                RailButton(systemName: "book.fill", label: "Diary") { openStaffTab?(.diary) }
                RailButton(systemName: "message.fill", label: "Messages", selected: true) { writing = false }
            }
            .padding(.horizontal, 2)
            .padding(.vertical, 4)
            .modifier(BarPill())
            .accessibilityElement(children: .contain)
            // Sat just above "More".
            .position(x: right, y: foot - CameraFrame.size / 2 - AppSpace.s1 - (3 * RailButton.height + 8) / 2)
            CameraCornerButton(systemName: "ellipsis", label: "More") { openStaffTab?(.more) }
                .position(x: right, y: foot)
        }
    }

    // MARK: Other postures

    private func openPage(strip: Bool) -> some View {
        GeometryReader { space in
            if space.size.width < 600 {
                VStack(spacing: AppSpace.s2) {
                    heading
                    content(strip: strip)
                }
                .padding(AppSpace.s2)
            } else {
                columns(width: space.size.width, strip: strip)
            }
        }
    }

    private func columns(width: CGFloat, strip: Bool) -> some View {
        HStack(spacing: AppSpace.s2) {
            VStack(spacing: CameraFrame.gap) {
                title("Messages")
                list
            }
            .frame(width: width / 3)
            Divider()
            VStack(spacing: CameraFrame.gap) {
                if let row = model.openRow {
                    title(row.title)
                    chat(row, strip: strip)
                } else {
                    Spacer()
                }
            }
        }
        .padding(AppSpace.s2)
        // Something to read in the second column from the start. It stays unread until tapped.
        // Its own task, so folding the phone halfway through does not leave it loading.
        .onChange(of: model.rows.first?.id, initial: true) {
            if model.openRow == nil, let first = model.rows.first {
                Task { await model.open(first.id, chosen: false) }
            }
        }
    }

    // MARK: Shared

    private func title(_ words: String) -> some View {
        Text(words)
            .font(CameraFrame.lettering)
            .textCase(.uppercase)
            .lineLimit(1)
            .minimumScaleFactor(0.7)
            .foregroundStyle(Color.primary)
            .frame(maxWidth: .infinity, minHeight: 30, alignment: .leading)
            .accessibilityAddTraits(.isHeader)
    }

    /// The narrow screen's one line: the page's name, or whose chat is open and the way back.
    private var heading: some View {
        HStack(spacing: CameraFrame.gap) {
            if let row = model.openRow {
                Button {
                    model.close()
                } label: {
                    Image(systemName: "chevron.left")
                        .font(.system(size: 17, weight: .bold))
                        .foregroundStyle(Color.primary)
                        .frame(width: 30, height: 44)
                        .contentShape(Rectangle())
                }
                .accessibilityLabel("All messages")
                title(row.title)
            } else {
                title("Messages")
                    .padding(.leading, CameraFrame.gap)
            }
        }
    }

    @ViewBuilder
    private func content(strip: Bool) -> some View {
        if let row = model.openRow {
            chat(row, strip: strip)
        } else {
            list
        }
    }

    private var list: some View {
        ScrollView {
            LazyVStack(spacing: 6) {
                switch model.listState {
                case .loading:
                    ProgressView("Loading messages")
                        .padding(.top, AppSpace.s4)
                case .failed:
                    problem("Messages couldn't be loaded.") { await model.refresh() }
                case .loaded:
                    if model.isStale {
                        problem("This list may be out of date.") { await model.refresh() }
                    }
                    ForEach(model.rows) { line in
                        Button {
                            Task { await model.open(line.id) }
                        } label: {
                            row(line)
                        }
                        .buttonStyle(.plain)
                    }
                    Text(footer)
                        .font(.caption2)
                        .foregroundStyle(AppColor.textSecondary)
                        .multilineTextAlignment(.center)
                }
            }
        }
        .scrollIndicators(.hidden)
        .refreshable { await model.refresh() }
    }

    private var footer: String {
        if model.isPractice { return "Practice messages. Nothing is sent." }
        return model.rows.isEmpty
            ? "No open messages. Finished chats are on the website."
            : "Finished chats are on the website."
    }

    private func problem(_ words: String, retry: @escaping @MainActor () async -> Void) -> some View {
        VStack(spacing: 0) {
            Text(words)
                .font(.footnote)
                .foregroundStyle(AppColor.destructive)
                .multilineTextAlignment(.center)
            Button("Try again") { Task { await retry() } }
                .font(.footnote.weight(.semibold))
                .frame(minHeight: 44)
        }
        .frame(maxWidth: .infinity)
    }

    private func row(_ line: StaffMessageRow) -> some View {
        let chosen = line.id == model.openRow?.id
        let about = [line.dogs.joined(separator: ", "), line.channelLabel].filter { !$0.isEmpty }
        let shape = RoundedRectangle(cornerRadius: 12, style: .continuous)
        return VStack(alignment: .leading, spacing: 2) {
            HStack(spacing: 6) {
                Text(line.name).font(.subheadline.weight(.bold))
                Text(about.joined(separator: " · "))
                    .font(.caption).foregroundStyle(AppColor.textSecondary)
                Spacer(minLength: 0)
                Text(StaffInbox.listTime(line.lastAt, now: model.now)).font(.caption).foregroundStyle(AppColor.textSecondary)
                if line.isUnread {
                    Circle().fill(AppColor.accentBlueDeep).frame(width: 9, height: 9)
                }
            }
            .lineLimit(1)
            Text((line.lastFromSalon ? "Salon: " : "") + line.lastText.replacingOccurrences(of: "\n", with: " "))
                .font(line.isUnread ? .footnote.weight(.semibold) : .footnote)
                .lineLimit(1)
        }
        .foregroundStyle(AppColor.textPrimary)
        .padding(.horizontal, 12)
        .padding(.vertical, 7)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(
            chosen ? AppColor.accentBlueDeep.opacity(0.14) : Color.primary.opacity(0.04), in: shape)
        .overlay {
            if chosen { shape.strokeBorder(AppColor.accentBlueDeep.opacity(0.6), lineWidth: 1.5) }
        }
        .contentShape(Rectangle())
        .accessibilityElement(children: .combine)
        .accessibilityValue(line.isUnread ? "Unread" : "")
        .accessibilityAddTraits(chosen ? .isSelected : [])
    }

    private func chat(_ row: StaffMessageRow, strip: Bool) -> some View {
        VStack(spacing: CameraFrame.gap) {
            ScrollView {
                VStack(spacing: CameraFrame.gap) {
                    if model.threadState == .loading {
                        ProgressView("Loading this chat")
                            .padding(.top, AppSpace.s4)
                    }
                    ForEach(model.messages) { bubble($0, in: row) }
                }
            }
            .defaultScrollAnchor(.bottom)
            // A new chat starts at its own latest message.
            .id(row.id)
            .scrollIndicators(.hidden)
            .scrollDismissesKeyboard(.interactively)
            composer(to: row, strip: strip)
        }
    }

    private func bubble(_ message: StaffMessage, in row: StaffMessageRow) -> some View {
        VStack(alignment: message.fromSalon ? .trailing : .leading, spacing: 2) {
            Text(message.text)
                .font(.body)
                .foregroundStyle(AppColor.textPrimary)
                .padding(.horizontal, 12)
                .padding(.vertical, 8)
                .background(
                    message.fromSalon
                        ? AppColor.accentBlueDeep.opacity(0.14) : Color.primary.opacity(0.06),
                    in: RoundedRectangle(cornerRadius: 16, style: .continuous))
            Text(caption(message, in: row))
                .font(.caption2)
                .foregroundStyle(message.delivery == .failed ? AppColor.destructive : AppColor.textSecondary)
        }
        .padding(message.fromSalon ? .leading : .trailing, 48)
        .frame(maxWidth: .infinity, alignment: message.fromSalon ? .trailing : .leading)
        .accessibilityElement(children: .combine)
        .accessibilityHint(message.fromSalon ? "From the salon" : "From the customer")
    }

    private func caption(_ message: StaffMessage, in row: StaffMessageRow) -> String {
        if message.delivery == .practice { return "Practice only, not sent" }
        var parts = [StaffInbox.messageTime(message.sentAt, now: model.now)]
        // Someone with the app has more than one way of writing in the same chat.
        if row.appConversationID != nil, row.text != nil, let channel = message.channel {
            parts.append(channel.label)
        }
        if message.delivery == .failed { parts.append("Not delivered") }
        return parts.joined(separator: " · ")
    }

    // MARK: Replying

    @ViewBuilder
    private func composer(to row: StaffMessageRow, strip: Bool) -> some View {
        let route = model.route
        VStack(alignment: .leading, spacing: 4) {
            if model.threadState == .failed {
                problem("This chat couldn't be loaded, so replies are off.") { await model.loadThread() }
            } else if model.isUncertain {
                note("That reply may have been sent. Check with the customer or the website before sending it again.",
                     colour: AppColor.destructive)
                HStack(spacing: AppSpace.s2) {
                    Button("I've checked") { model.confirmChecked() }
                        .frame(minHeight: 44)
                    websiteLink
                }
                .font(.footnote.weight(.semibold))
            } else {
                switch model.notice {
                case .problem(let words): note(words, colour: AppColor.destructive)
                case .information(let words): note(words, colour: AppColor.textPrimary)
                case nil: EmptyView()
                }
                note(model.isSending ? "Sending…" : route.words, colour: AppColor.textSecondary)
                if case .blocked = route {
                    websiteLink.font(.footnote.weight(.semibold))
                }
            }
            if route.channel != nil {
                HStack(alignment: .bottom, spacing: CameraFrame.gap) {
                    // Names who the words are going to.
                    TextField(
                        "\(model.isPractice ? "Practice reply" : "Reply") to \(row.name)",
                        text: $model.draft, axis: .vertical)
                        .lineLimit(1...4)
                        .focused($writing)
                        .disabled(model.isSending)
                        .padding(.horizontal, 14)
                        .padding(.vertical, 10)
                        .background(
                            Color.primary.opacity(0.06),
                            in: RoundedRectangle(cornerRadius: 20, style: .continuous))
                    // Without the strip down the right, Send stays beside the words.
                    if !strip { sendButton(size: CameraFrame.size) }
                }
            }
        }
    }

    private func note(_ words: String, colour: Color) -> some View {
        Text(words)
            .font(.caption)
            .foregroundStyle(colour)
            .fixedSize(horizontal: false, vertical: true)
            .frame(maxWidth: .infinity, alignment: .leading)
    }

    private var websiteLink: some View {
        Link("Open the website inbox", destination: StaffLinks.inbox)
            .frame(minHeight: 44)
    }

    /// The word and its button under the battery, spaced as the clock and battery are.
    private func stripSend(under battery: CGFloat) -> some View {
        let spacing = CameraFrame.batteryCentre - CameraFrame.clockCentre
        let word = battery + spacing + 1
        return GeometryReader { screen in
            let right = screen.size.width - CameraFrame.inset
            Text("SEND")
                .font(CameraFrame.lettering)
                .foregroundStyle(Color.primary)
                .accessibilityHidden(true)
                .position(x: right, y: word)
            sendButton(size: CameraFrame.ringSize)
                .position(x: right, y: word + spacing)
        }
    }

    private func sendButton(size: CGFloat) -> some View {
        // What the page shows when Send is tapped is what the reply is held to.
        let route = model.route
        let label = model.isPractice
            ? "Send practice reply" : "Send" + (route.channel.map { " by \($0.label)" } ?? "")
        return CameraCornerButton(systemName: "arrow.up", label: label, size: size) {
            Task { await model.send(as: route) }
        }
        .disabled(!model.canSend)
        .opacity(model.canSend ? 1 : 0.35)
    }
}
