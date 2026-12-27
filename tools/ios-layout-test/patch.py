"""CI-only: let the Debug sample screens show Dogs and Messages with made-up data.

Run on the CI checkout before building. Nothing here is committed to the app.
"""
import pathlib

def sub(path, old, new, count=1):
    p = pathlib.Path(path)
    s = p.read_text()
    if s.count(old) < count:
        raise SystemExit(f"patch target missing in {path}: {old!r}")
    p.write_text(s.replace(old, new, count))

shell = "ios/SmarterDog/CustomerShell.swift"
sub(shell, "    var reminders: CustomerPushCoordinator? = nil\n",
    "    var reminders: CustomerPushCoordinator? = nil\n"
    "    var dogsClient: SalonDogsClient? = SupabaseDogsClient.shared\n"
    "    var messengerClient: SalonMessengerClient? = SupabaseMessengerClient.shared\n"
    "    var startTab: String? = nil\n")
sub(shell, "                DogsView()\n", "                DogsView(client: dogsClient)\n")
sub(shell, "MessagesView(client: SupabaseMessengerClient.shared)", "MessagesView(client: messengerClient)")
sub(shell, "        .task { await bookingSwitch.refresh() }\n",
    "        .task {\n"
    "            switch startTab {\n"
    "            case \"bookings\": tab = .bookings\n"
    "            case \"dogs\": tab = .dogs\n"
    "            case \"messages\": tab = .messages\n"
    "            case \"account\": tab = .account\n"
    "            default: break\n"
    "            }\n"
    "            await bookingSwitch.refresh()\n"
    "        }\n")

app = "ios/SmarterDog/SmarterDogApp.swift"
sub(app, "                    homeClient: SampleHomeClient()\n",
    "                    homeClient: SampleHomeClient(),\n"
    "                    dogsClient: LayoutDogsClient(),\n"
    "                    messengerClient: LayoutMessengerClient(),\n"
    "                    startTab: Self.argument(after: \"-sampleTab\")\n")
p = pathlib.Path(app)
p.write_text(p.read_text() + '''
#if DEBUG
struct LayoutDogsClient: SalonDogsClient {
    func loadDogs() async throws -> [DogDetailRow] {
        [
            DogDetailRow(id: "d1", name: "Biscuit", breed: "Cockapoo", size: "medium", sex: "female", last_groomed_date: "2026-11-11"),
            DogDetailRow(id: "d2", name: "Moose", breed: "Newfoundland", size: "large", sex: "male"),
            DogDetailRow(id: "d3", name: "Pip", breed: "Cavapoo", reported_size: "small"),
        ]
    }
    func ownHumanId() async throws -> String? { "h1" }
    func addDog(_ draft: DogDraft, humanId: String) async throws {}
    func updateDog(id: String, _ draft: DogDraft) async throws {}
}

struct LayoutMessengerClient: SalonMessengerClient {
    func loadThread() async throws -> [AppThreadMessage] {
        let start = Date().addingTimeInterval(-86_400)
        let lines: [(String, String)] = [
            ("customer", "Hi, can Biscuit come a little later on Tuesday?"),
            ("staff", "Of course. 10:00 is free, would that suit you?"),
            ("customer", "Perfect, thank you."),
            ("staff", "All booked. We will send a message when Biscuit is ready to collect. Please bring a lead and let us know if anything has changed with skin or ears since last time."),
            ("customer", "No changes, see you then!"),
        ]
        return lines.enumerated().map { i, line in
            AppThreadMessage(id: "m\\(i)", sender: line.0, body: line.1, createdAt: start.addingTimeInterval(Double(i) * 600))
        }
    }
    func send(_ body: String) async throws {}
    func changes() -> AsyncStream<Void> { AsyncStream { $0.finish() } }
}
#endif
''')
