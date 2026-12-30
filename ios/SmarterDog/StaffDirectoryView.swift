import SwiftUI

/// What is open beside, or over, the list.
enum StaffDirectorySelection: Equatable {
    case dog(StaffDirectoryDog)
    case customer(StaffDirectoryCustomer)
}

/// The Customers tab: search dogs or owners and read their details. Read only; changes
/// are still made on the website (More).
struct StaffDirectoryView: View {
    @State private var model: StaffDirectoryModel
    @State private var selection: StaffDirectorySelection?
    /// Read when the sheet is dismissed, which can be after the screen has changed shape.
    @State private var isPaired = false

    init(client: StaffDirectoryClient? = SupabaseStaffDirectoryClient.shared) {
        _model = State(initialValue: StaffDirectoryModel(client: client))
    }

    var body: some View {
        VStack(spacing: 0) {
            StaffBrandBar()
                .padding(.horizontal, AppSpace.s2)
                .padding(.top, AppSpace.s1)
            ScreenPairReader { paired in
                MasterDetailPair {
                    UpperPaneReader { separated in
                        ReadingScroll {
                            VStack(alignment: .leading, spacing: AppSpace.s1_5) {
                                if !separated { header }
                                list
                            }
                            .padding(AppSpace.s2)
                        }
                        // The floating tab bar sits over the bottom of a split screen.
                        .contentMargins(.bottom, paired ? 72 : 0, for: .scrollContent)
                        .scrollDismissesKeyboard(.immediately)
                        .refreshable { await model.load(force: true) }
                    }
                } detail: {
                    if let selection {
                        detail(selection)
                    } else {
                        ReadingScroll {
                            Text("Select a dog or a customer to see the details.")
                                .font(.body)
                                .foregroundStyle(AppColor.textSecondary)
                                .frame(maxWidth: .infinity, alignment: .leading)
                                .padding(AppSpace.s2)
                        }
                    }
                }
                .onChange(of: paired, initial: true) { _, now in isPaired = now }
                // One column: the open record is a sheet. Two columns: it is the right pane.
                .sheet(isPresented: Binding(
                    get: { selection != nil && !paired },
                    // Unfolding dismisses the sheet too. Only a dismissal in one column
                    // closes the record, so it carries on into the right pane.
                    set: { if !$0 && !isPaired { selection = nil } }
                )) {
                    if let selection {
                        VStack(spacing: 0) {
                            HStack {
                                Spacer()
                                StaffSheetCloseButton { self.selection = nil }
                            }
                            .padding([.top, .horizontal], AppSpace.s2)
                            detail(selection)
                        }
                        .background(AppColor.surface.ignoresSafeArea())
                    }
                }
            }
        }
        .background(AppColor.surface.ignoresSafeArea())
        .adaptiveScreen(paired: true) {
            ReadingScroll { header.padding(AppSpace.s2) }
        }
        // Waits for a pause in typing before asking the salon.
        .task(id: model.query) {
            if !model.search.isEmpty {
                do { try await Task.sleep(for: .milliseconds(300)) } catch { return }
            }
            await model.load()
        }
    }

    private func detail(_ selection: StaffDirectorySelection) -> some View {
        StaffDirectoryDetail(selection: selection, model: model) { self.selection = $0 }
    }

    private var header: some View {
        VStack(alignment: .leading, spacing: AppSpace.s1_5) {
            Text("Customers")
                .appHeading(.largeTitle)
                .foregroundStyle(AppColor.textPrimary)
                .accessibilityAddTraits(.isHeader)
            TextField("Dog, breed, owner or phone", text: $model.search)
                .textInputAutocapitalization(.never)
                .autocorrectionDisabled()
                .submitLabel(.search)
                .accessibilityLabel("Search by dog, breed, owner or phone")
                .frame(minHeight: 44)
                .padding(.horizontal, AppSpace.s2)
                .background(AppColor.surfaceRaised, in: Capsule())
                .overlay(Capsule().strokeBorder(AppColor.separator, lineWidth: 1))
            Picker("Show", selection: $model.section) {
                ForEach(StaffDirectorySection.allCases, id: \.self) { Text($0.rawValue).tag($0) }
            }
            .pickerStyle(.segmented)
        }
    }

    @ViewBuilder
    private var list: some View {
        switch model.state {
        case .loading:
            ProgressView("Loading")
                .frame(maxWidth: .infinity, minHeight: 88)
        case .failed:
            VStack(spacing: AppSpace.s1) {
                ErrorNote(message: "We couldn't load this list. Check your connection and try again.")
                PrimaryButton(title: "Try again") { Task { await model.load(force: true) } }
            }
        case .loaded:
            if model.total == 0 {
                Text(model.search.isEmpty ? "Nothing on file." : "No matches.")
                    .font(.body)
                    .foregroundStyle(AppColor.textSecondary)
            } else {
                SectionLabel(text: countText)
                LazyVStack(spacing: AppSpace.s1) {
                    switch model.section {
                    case .dogs:
                        ForEach(model.dogs) { dog in
                            StaffDirectoryRow(
                                title: dog.displayName,
                                subtitle: [dog.breedText, dog.owner?.fullName].compactMap { $0 }.joined(separator: " · "),
                                warning: dog.warnings.first
                            ) { selection = .dog(dog) }
                        }
                    case .customers:
                        ForEach(model.customers) { customer in
                            StaffDirectoryRow(title: customer.fullName, subtitle: customer.phoneText ?? "No phone number") {
                                selection = .customer(customer)
                            }
                        }
                    }
                }
                if model.hasMore {
                    if model.moreFailed {
                        ErrorNote(message: "We couldn't load more. Try again.")
                    }
                    PrimaryButton(title: "Show more", busy: model.loadingMore) { Task { await model.loadMore() } }
                }
            }
        }
    }

    private var countText: String {
        let noun = model.section == .dogs ? "dog" : "customer"
        return model.total == 1 ? "1 \(noun)" : "\(model.total) \(noun)s"
    }
}

private struct StaffDirectoryRow: View {
    let title: String
    let subtitle: String
    var warning: String? = nil
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            HStack(spacing: AppSpace.s1_5) {
                VStack(alignment: .leading, spacing: 2) {
                    Text(title)
                        .font(.body.weight(.semibold))
                        .foregroundStyle(AppColor.textPrimary)
                    if !subtitle.isEmpty {
                        Text(subtitle)
                            .font(.subheadline)
                            .foregroundStyle(AppColor.textSecondary)
                    }
                    if let warning {
                        Label(warning, systemImage: "exclamationmark.triangle.fill")
                            .font(.subheadline.weight(.semibold))
                            .foregroundStyle(AppColor.destructive)
                    }
                }
                .multilineTextAlignment(.leading)
                Spacer(minLength: AppSpace.s1)
                Image(systemName: "chevron.right")
                    .foregroundStyle(AppColor.textSecondary)
                    .accessibilityHidden(true)
            }
            .frame(minHeight: 44)
            .cardSurface()
        }
        .buttonStyle(.plain)
    }
}

private struct StaffDirectoryDetail: View {
    let selection: StaffDirectorySelection
    let model: StaffDirectoryModel
    let open: (StaffDirectorySelection) -> Void

    var body: some View {
        ReadingScroll {
            VStack(alignment: .leading, spacing: AppSpace.s2) {
                switch selection {
                case .dog(let dog):
                    dogDetail(dog)
                case .customer(let customer):
                    StaffDirectoryCustomerDetail(customer: customer, model: model, open: open)
                        .id(customer.id)
                }
            }
            .padding(AppSpace.s2)
            .frame(maxWidth: .infinity, alignment: .leading)
        }
    }

    @ViewBuilder
    private func dogDetail(_ dog: StaffDirectoryDog) -> some View {
        Text(dog.displayName)
            .appHeading(.title)
            .foregroundStyle(AppColor.textPrimary)
            .accessibilityAddTraits(.isHeader)
        let facts = [dog.breedText, dog.sizeText].compactMap { $0 }.joined(separator: " · ")
        if !facts.isEmpty {
            Text(facts)
                .font(.body)
                .foregroundStyle(AppColor.textSecondary)
        }
        if !dog.warnings.isEmpty {
            VStack(alignment: .leading, spacing: AppSpace.s1) {
                SectionLabel(text: "Warnings")
                ForEach(Array(dog.warnings.enumerated()), id: \.offset) { _, warning in
                    Label(warning, systemImage: "exclamationmark.triangle.fill")
                        .font(.body.weight(.semibold))
                        .foregroundStyle(AppColor.destructive)
                }
            }
            .cardSurface()
        }
        VStack(alignment: .leading, spacing: AppSpace.s1) {
            SectionLabel(text: "Grooming notes")
            Text(dog.notes ?? "None recorded.")
                .font(.body)
                .foregroundStyle(AppColor.textPrimary)
                .textSelection(.enabled)
        }
        .cardSurface()
        if let owner = dog.owner {
            SectionLabel(text: "Owner")
            StaffDirectoryRow(title: owner.fullName, subtitle: owner.phoneText ?? "No phone number") {
                open(.customer(owner))
            }
        }
    }
}

private struct StaffDirectoryCustomerDetail: View {
    let customer: StaffDirectoryCustomer
    let model: StaffDirectoryModel
    let open: (StaffDirectorySelection) -> Void

    private enum Dogs {
        case loading
        case loaded([StaffDirectoryDog])
        case failed
    }

    @State private var dogs: Dogs = .loading

    var body: some View {
        VStack(alignment: .leading, spacing: AppSpace.s2) {
            Text(customer.fullName)
                .appHeading(.title)
                .foregroundStyle(AppColor.textPrimary)
                .accessibilityAddTraits(.isHeader)
            Text(customer.phoneText ?? "No phone number")
                .font(.title3)
                .foregroundStyle(AppColor.textPrimary)
                .textSelection(.enabled)
            if let call = customer.phoneURL(scheme: "tel"), let text = customer.phoneURL(scheme: "sms") {
                HStack(spacing: AppSpace.s1) {
                    contact("Call", systemImage: "phone.fill", url: call)
                    contact("Text", systemImage: "message.fill", url: text)
                }
            }
            SectionLabel(text: "Dogs")
            switch dogs {
            case .loading:
                ProgressView("Loading")
            case .failed:
                ErrorNote(message: "We couldn't load their dogs.")
                PrimaryButton(title: "Try again") { Task { await load() } }
            case .loaded(let list):
                if list.isEmpty {
                    Text("No dogs on file.")
                        .font(.body)
                        .foregroundStyle(AppColor.textSecondary)
                }
                ForEach(list) { dog in
                    StaffDirectoryRow(title: dog.displayName, subtitle: dog.breedText ?? "", warning: dog.warnings.first) {
                        var owned = dog
                        owned.owner_name = customer.name ?? ""
                        owned.owner_surname = customer.surname
                        owned.owner_phone = customer.phone
                        open(.dog(owned))
                    }
                }
            }
        }
        .task { await load() }
    }

    private func load() async {
        dogs = .loading
        let found = await model.dogs(ownedBy: customer.id)
        dogs = found.map { .loaded($0) } ?? .failed
    }

    private func contact(_ title: String, systemImage: String, url: URL) -> some View {
        Link(destination: url) {
            Label(title, systemImage: systemImage)
                .font(.body.weight(.semibold))
                .foregroundStyle(AppColor.onAction)
                .frame(maxWidth: .infinity, minHeight: 44)
                .background(AppColor.actionYellow, in: Capsule())
        }
    }
}
