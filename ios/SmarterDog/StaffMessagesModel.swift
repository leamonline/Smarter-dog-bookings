import Foundation
import Observation

/// What the staff Messages page asks the salon.
protocol StaffMessagesClient: Sendable {
    /// Sample mode: replies stay on the phone and the page says so.
    var isPractice: Bool { get }
    func loadInbox() async throws -> StaffInboxRead
    /// Oldest first.
    func loadThread(_ request: StaffThreadRequest) async throws -> [StaffMessage]
    func markRead(textConversationID: String?, appConversationID: String?) async throws
    /// Sends one reply, once. Never tries again, or another way, by itself.
    func send(_ text: String, by route: StaffReplyRoute) async -> StaffReplyOutcome
    /// Yields when anything in the inbox may have changed.
    func changes() -> AsyncStream<Void>
}

/// The staff Messages page's state. Here rather than in the view so Linux CI can test it.
@MainActor
@Observable
final class StaffMessagesModel {
    enum LoadState: Equatable { case loading, loaded, failed }

    enum Notice: Equatable {
        case problem(String)
        case information(String)
    }

    private(set) var listState: LoadState = .loading
    private(set) var rows: [StaffMessageRow] = []
    /// A refresh failed while an older list is on screen.
    private(set) var isStale = false

    /// The open conversation. Kept if it leaves the list while someone is reading it.
    private(set) var openRow: StaffMessageRow?
    private(set) var threadState: LoadState = .loading
    private(set) var messages: [StaffMessage] = []

    private(set) var isSending = false
    /// What is being typed, by line, so words for one person are never carried to another.
    private var drafts: [String: String] = [:]
    private var notices: [String: Notice] = [:]
    /// Lines whose last reply may or may not have gone.
    private var uncertain: Set<String> = []

    /// True while a person can see the page. Nothing is marked read otherwise.
    var isShowing = false {
        didSet {
            if isShowing, !oldValue { Task { await markReadIfSeen() } }
        }
    }
    /// The open conversation was picked by a person, not opened to fill the second column.
    private var wasChosen = false

    let client: StaffMessagesClient?
    private let clock: @Sendable () -> Date
    private let coalesceWindow: Duration
    /// Bumped on every read, so a slow answer never replaces a newer one or another person's.
    @ObservationIgnored private var listRequest = 0
    @ObservationIgnored private var threadRequest = 0

    init(
        client: StaffMessagesClient?,
        clock: @escaping @Sendable () -> Date = { Date() },
        coalesceWindow: Duration = .milliseconds(300)
    ) {
        self.client = client
        self.clock = clock
        self.coalesceWindow = coalesceWindow
    }

    var isPractice: Bool { client?.isPractice == true }
    var now: Date { clock() }

    var draft: String {
        get { openRow.flatMap { drafts[$0.id] } ?? "" }
        set { if let id = openRow?.id { drafts[id] = newValue } }
    }
    var notice: Notice? { openRow.flatMap { notices[$0.id] } }
    var isUncertain: Bool { openRow.map { uncertain.contains($0.id) } ?? false }

    /// Where a reply to the open conversation goes. Known only once its messages are read.
    var route: StaffReplyRoute {
        guard let openRow else { return .checking }
        return StaffInbox.route(for: openRow, messages: threadState == .loaded ? messages : nil, now: now)
    }

    var canSend: Bool {
        route.channel != nil && !isSending && !isUncertain && !trimmedDraft.isEmpty
    }
    private var trimmedDraft: String { draft.trimmingCharacters(in: .whitespacesAndNewlines) }

    // MARK: Reading

    /// Reads the inbox, then again whenever the salon says something changed, until cancelled.
    func run() async {
        await refresh()
        guard let client else { return }
        for await _ in client.changes() {
            // A burst of changes is one refresh.
            try? await Task.sleep(for: coalesceWindow)
            if Task.isCancelled { return }
            await refresh()
        }
    }

    func refresh() async {
        guard let client else {
            listState = .failed
            return
        }
        listRequest += 1
        let request = listRequest
        do {
            let read = try await client.loadInbox()
            guard request == listRequest else { return }
            rows = StaffInbox.rows(read)
            listState = .loaded
            isStale = false
            followOpenRow()
        } catch {
            guard request == listRequest, !Task.isCancelled else { return }
            if listState == .loaded { isStale = true } else { listState = .failed }
        }
        await loadThread()
    }

    /// Keeps the open conversation on its fresh line. An app-only customer who writes on
    /// WhatsApp gets a new line, and what was being typed to them goes with it.
    private func followOpenRow() {
        guard let open = openRow else { return }
        if let same = rows.first(where: { $0.id == open.id }) {
            openRow = same
        } else if open.text == nil, let human = open.humanID,
                  let moved = rows.first(where: { $0.humanID == human }) {
            if drafts[moved.id, default: ""].isEmpty { drafts[moved.id] = drafts[open.id] }
            drafts[open.id] = nil
            notices[moved.id] = notices.removeValue(forKey: open.id)
            if uncertain.remove(open.id) != nil { uncertain.insert(moved.id) }
            openRow = moved
        }
    }

    /// `chosen` is false when the page opens one itself, which must not count as reading it.
    func open(_ id: String, chosen: Bool = true) async {
        guard let row = rows.first(where: { $0.id == id }) else { return }
        if openRow?.id != id {
            messages = []
            threadState = .loading
        }
        openRow = row
        wasChosen = chosen
        await loadThread()
    }

    func close() {
        openRow = nil
        wasChosen = false
        messages = []
        threadState = .loading
        threadRequest += 1
    }

    func loadThread() async {
        guard let client, let row = openRow, let wanted = StaffInbox.request(for: row) else { return }
        threadRequest += 1
        let request = threadRequest
        do {
            let read = try await client.loadThread(wanted)
            guard request == threadRequest else { return }
            messages = read
            threadState = .loaded
        } catch {
            guard request == threadRequest, !Task.isCancelled else { return }
            // Replies stay off until it reads: where they last wrote may have changed.
            threadState = .failed
        }
        await markReadIfSeen()
    }

    private func markReadIfSeen() async {
        guard let client, isShowing, wasChosen, threadState == .loaded, let row = openRow, row.isUnread
        else { return }
        let text = row.textUnread > 0 ? row.text?.id : nil
        let app = row.appUnread > 0 ? row.appConversationID : nil
        openRow?.textUnread = 0
        openRow?.appUnread = 0
        if let index = rows.firstIndex(where: { $0.id == row.id }) {
            rows[index].textUnread = 0
            rows[index].appUnread = 0
        }
        // If this fails, the next read of the inbox shows it unread again.
        try? await client.markRead(textConversationID: text, appConversationID: app)
    }

    // MARK: Replying

    /// Sends the draft. `shown` is where the page said it would go when Send was tapped; if
    /// that has changed since, nothing is sent and staff are told.
    func send(as shown: StaffReplyRoute) async {
        guard let client, let row = openRow, canSend else { return }
        let text = trimmedDraft
        guard text.utf16.count <= StaffInbox.maxReplyLength else {
            notices[row.id] = .problem(StaffInbox.tooLong)
            return
        }
        let route = route
        guard route == shown else {
            notices[row.id] = .problem("Where this reply goes has just changed. Check the line above, then send.")
            return
        }
        isSending = true
        notices[row.id] = nil
        wasChosen = true
        let outcome = await client.send(text, by: route)
        isSending = false

        // Its line may have been replaced while the reply was going.
        let id: String
        if row.text == nil, let human = row.humanID, !rows.contains(where: { $0.id == row.id }) {
            id = rows.first { $0.humanID == human }?.id ?? row.id
        } else {
            id = row.id
        }
        switch outcome {
        case .sent(let recorded):
            drafts[id] = nil
            if !recorded {
                notices[id] = .information("Sent, but it couldn't be saved in this chat. Don't send it again.")
            }
        case .notSent(let reason):
            notices[id] = .problem(reason)
        case .unknown:
            uncertain.insert(id)
        }
        await refresh()
    }

    /// Staff have looked and want to be able to reply again.
    func confirmChecked() {
        if let id = openRow?.id { uncertain.remove(id) }
    }
}
