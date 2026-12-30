import SwiftUI

/// Phone-first customer sign-in, plus the staff email screen.
struct SignInView: View {
    var auth: AuthService
    @Environment(\.verticalSizeClass) private var verticalSizeClass

    @State private var stage = Stage.phone
    @State private var phone = ""
    @State private var password = ""
    @State private var code = ""
    @State private var email = ""
    @State private var showPassword = false
    @State private var recognised = ""
    @State private var errorText: String?
    @State private var captchaNote: String?
    @State private var captchaToken: String?
    @State private var captchaID = 0
    @State private var submitting = false
    @State private var cooldown = 0
    @State private var cooldownID = 0
    @FocusState private var focused: Field?

    private enum Stage {
        case phone
        case password
        case sendCode
        case code
        case unknown
        case staff
    }

    private enum Field: Hashable {
        case phone
        case password
        case code
        case email
    }

    var body: some View {
        Group {
            if stage == .staff {
                PaperScreen(staffMark: true) {
                    header
                    stageContent
                    if let errorText { ErrorNote(message: errorText) }
                }
            } else {
                customerSignIn
            }
        }
        .onChange(of: stage) { _, newStage in
            errorText = nil
            captchaNote = nil
            captchaToken = nil
            if newStage == .phone || newStage == .staff {
                password = ""
            }
            if newStage == .phone {
                code = ""
                cooldown = 0
                cooldownID += 1
            }
            focused = focus(for: newStage)
        }
        .onChange(of: errorText) { _, message in
            announce(message)
        }
        .onAppear {
            focused = .phone
        }
    }

    private var header: some View {
        VStack(alignment: .leading, spacing: AppSpace.s2) {
            if stage == .phone {
                phoneHero
            } else {
                compactHeader
            }
        }
    }

    private var phoneHero: some View {
        VStack(spacing: AppSpace.s2) {
            ZStack(alignment: .bottomTrailing) {
                BrandLogo(size: 156, lift: true, label: "Smarter Dog")
                MascotBadge(name: "MascotHello", size: 74)
                    .rotationEffect(.degrees(8))
                    .offset(x: 18, y: 16)
            }
            .frame(maxWidth: .infinity)
            .padding(.top, 34)
            VStack(spacing: 0) {
                Text("Come scruffy.")
                Text("Leave gorgeous.")
                    .background(alignment: .center) {
                        Highlighter()
                            .frame(height: 22)
                            .padding(.horizontal, -4)
                    }
            }
            .font(V2Font.heroTitleSignIn)
            .tracking(-1.4)
            .multilineTextAlignment(.center)
            .foregroundStyle(V2Color.ink)
            .minimumScaleFactor(0.8)
            .accessibilityElement(children: .combine)
            .accessibilityAddTraits(.isHeader)
            Text("Ey up, pup!")
                .font(V2Font.script)
                .foregroundStyle(V2Color.brandBlue)
                .rotationEffect(.degrees(-3))
                .accessibilityHidden(true)
        }
    }

    private var customerSignIn: some View {
        VStack(spacing: 0) {
            FlyerStripe(thick: true)
                .padding(.horizontal, 16)
                .padding(.top, 8)
                .padding(.bottom, 8)
            ScrollView {
                AdaptivePair(spacing: AppSpace.s3) {
                    if verticalSizeClass == .compact {
                        compactHeader.padding(.horizontal, V2Space.side)
                    } else {
                        phoneHero.padding(.horizontal, V2Space.side)
                    }
                } second: {
                    VStack(alignment: .leading, spacing: AppSpace.s3) {
                        stageContent
                        if let errorText { ErrorNote(message: errorText) }
                    }
                    .padding(.horizontal, V2Space.side)
                    .padding(.top, 8)
                }
                .padding(.bottom, 32)
                .frame(maxWidth: .infinity)
            }
            .scrollDismissesKeyboard(.interactively)
        }
        .adaptiveScreen(paired: true) {
            ViewThatFits(in: .vertical) {
                phoneHero.fixedSize(horizontal: false, vertical: true)
                BrandLogo(size: 120, lift: true, label: "Smarter Dog")
            }
        }
        .background(V2Color.paper.ignoresSafeArea())
    }

    private var compactHeader: some View {
        VStack(alignment: .leading, spacing: AppSpace.s1) {
            DogWordmark()
                .accessibilityAddTraits(.isHeader)
            WordmarkAccent()
            instructionText
        }
    }

    private var instructionText: some View {
        Text(instruction)
            .font(.subheadline)
            .foregroundStyle(AppColor.textSecondary)
            .fixedSize(horizontal: false, vertical: true)
            .frame(maxWidth: .infinity, alignment: .leading)
    }

    private var instruction: String {
        switch stage {
        case .phone:
            "Enter your mobile number and we'll take it from there."
        case .password:
            "Enter the password for \(recognised)."
        case .sendCode:
            "We'll text a code to \(recognised). Codes expire after a few minutes."
        case .code:
            "We just texted a code to \(recognised)."
        case .unknown:
            "We don't recognise \(recognised) yet."
        case .staff:
            "For the salon team. Customers use their mobile number."
        }
    }

    @ViewBuilder
    private var stageContent: some View {
        switch stage {
        case .phone:
            phoneStage
        case .password:
            passwordStage
        case .sendCode:
            sendCodeStage
        case .code:
            codeStage
        case .unknown:
            unknownStage
        case .staff:
            staffStage
        }
    }

    private var phoneStage: some View {
        VStack(alignment: .leading, spacing: AppSpace.s2) {
            labeledField("Mobile number", focused: focused == .phone) {
                TextField("07700 900123", text: $phone)
                    .keyboardType(.phonePad)
                    .textContentType(.telephoneNumber)
                    .textInputAutocapitalization(.never)
                    .autocorrectionDisabled()
                    .focused($focused, equals: .phone)
                    .accessibilityLabel("Mobile number")
            }

            V2PrimaryButton(title: submitting ? "Checking" : "Sign in", enabled: !submitting) {
                Task { await submitPhone() }
            }
            Button("Text me a code instead") {
                Task { await textCodeFromPhone() }
            }
            .font(V2Font.link)
            .foregroundStyle(V2Color.brandBlue)
            .frame(minHeight: 44)
            .disabled(submitting)
            Button { stage = .staff } label: {
                (
                    Text("Work at the salon? ").foregroundStyle(V2Color.muted)
                    + Text("Staff sign-in").foregroundStyle(V2Color.brandBlue)
                )
                .font(V2Font.meta)
                .frame(maxWidth: .infinity, minHeight: 44)
            }
            .buttonStyle(.plain)
            .accessibilityLabel("Staff sign-in")
        }
    }

    private var passwordStage: some View {
        VStack(alignment: .leading, spacing: AppSpace.s2) {
            labeledField("Password", focused: focused == .password) {
                passwordField
            }
            securityCheck
            if let captchaNote { ErrorNote(message: captchaNote) }
            PrimaryButton(title: "Sign in", busy: submitting, busyTitle: "Signing in") {
                Task { await submitPassword() }
            }
            Button("Forgotten your password? Text me a code") {
                Task { await sendCodeFromPassword() }
            }
            .buttonStyle(TextLinkButtonStyle())
            .disabled(submitting)
            Button("Use a different number") { stage = .phone }
                .buttonStyle(TextLinkButtonStyle())
        }
    }

    private var sendCodeStage: some View {
        VStack(alignment: .leading, spacing: AppSpace.s2) {
            securityCheck
            if let captchaNote { ErrorNote(message: captchaNote) }
            PrimaryButton(title: "Text me a code", busy: submitting, busyTitle: "Sending") {
                Task { await submitSendCode() }
            }
            Button("Use a different number") { stage = .phone }
                .buttonStyle(TextLinkButtonStyle())
        }
    }

    private var codeStage: some View {
        VStack(alignment: .leading, spacing: AppSpace.s2) {
            labeledField("Code", focused: focused == .code) {
                TextField("6-digit code", text: $code)
                    .keyboardType(.numberPad)
                    .textContentType(.oneTimeCode)
                    .textInputAutocapitalization(.never)
                    .autocorrectionDisabled()
                    .focused($focused, equals: .code)
                    .accessibilityLabel("Text message code")
                    .onChange(of: code) { _, newValue in
                        let digits = String(newValue.filter(\.isNumber).prefix(6))
                        if digits != newValue { code = digits }
                    }
            }
            PrimaryButton(title: "Continue", busy: submitting, busyTitle: "Checking") {
                Task { await submitCode() }
            }
            Text("To send another code, complete the security check.")
                .font(.subheadline)
                .foregroundStyle(AppColor.textSecondary)
                .fixedSize(horizontal: false, vertical: true)
            securityCheck
            if let captchaNote { ErrorNote(message: captchaNote) }
            Button(cooldown > 0 ? "Send a new code in \(cooldown)s" : "Send a new code") {
                Task { await submitSendCode() }
            }
            .buttonStyle(TextLinkButtonStyle())
            .disabled(submitting || cooldown > 0 || captchaToken == nil)
            Button("Use a different number") { stage = .phone }
                .buttonStyle(TextLinkButtonStyle())
        }
    }

    private var unknownStage: some View {
        VStack(alignment: .leading, spacing: AppSpace.s2) {
            Text("Join the Pack on the website and we'll get you set up. Once the salon has approved you, come back here and sign in with this number.")
                .font(.body)
                .foregroundStyle(AppColor.textPrimary)
                .fixedSize(horizontal: false, vertical: true)
            TextLink(title: "Join the Pack on the website", destination: SalonLinks.book)
            Button("Use a different number") { stage = .phone }
                .buttonStyle(TextLinkButtonStyle())
        }
    }

    private var staffStage: some View {
        VStack(alignment: .leading, spacing: AppSpace.s2) {
            labeledField("Email", focused: focused == .email) {
                TextField("name@smarterdog.co.uk", text: $email)
                    .keyboardType(.emailAddress)
                    .textContentType(.username)
                    .textInputAutocapitalization(.never)
                    .autocorrectionDisabled()
                    .focused($focused, equals: .email)
                    .accessibilityLabel("Email")
                    .submitLabel(.next)
                    .onSubmit { focused = .password }
            }
            labeledField("Password", focused: focused == .password) {
                passwordField
            }
            securityCheck
            if let captchaNote { ErrorNote(message: captchaNote) }
            PrimaryButton(title: "Sign in", busy: submitting, busyTitle: "Signing in") {
                Task { await submitStaff() }
            }
            Button("Customer sign in") { stage = .phone }
                .buttonStyle(TextLinkButtonStyle())
        }
    }

    private var passwordField: some View {
        HStack(spacing: AppSpace.s1) {
            Group {
                if showPassword {
                    TextField("Password", text: $password)
                } else {
                    SecureField("Password", text: $password)
                }
            }
            .textContentType(.password)
            .textInputAutocapitalization(.never)
            .autocorrectionDisabled()
            .focused($focused, equals: .password)
            .accessibilityLabel("Password")
            .frame(maxWidth: .infinity, alignment: .leading)

            Button {
                showPassword.toggle()
            } label: {
                Image(systemName: showPassword ? "eye.slash" : "eye")
                    .foregroundStyle(AppColor.textPrimary)
                    .frame(width: 44, height: 44)
            }
            .buttonStyle(.plain)
            .accessibilityLabel(showPassword ? "Hide password" : "Show password")
        }
    }

    private var securityCheck: some View {
        SecurityCheckView(siteKey: SupabaseConfig.turnstileSiteKey) { event in
            switch event {
            case .token(let token):
                captchaToken = token
                captchaNote = nil
            case .expired:
                captchaToken = nil
            case .failed:
                captchaToken = nil
                captchaNote = "The security check couldn't finish. Check your connection and try again."
            }
        }
        .id(captchaID)
    }

    private func textCodeFromPhone() async {
        await run {
            let next = try await auth.checkPhone(phone)
            switch next {
            case .password(let display), .textCode(let display):
                recognised = display
                stage = .sendCode
            case .unknown(let display):
                recognised = display
                stage = .unknown
            }
        }
    }

    private func submitPhone() async {
        await run {
            let next = try await auth.checkPhone(phone)
            switch next {
            case .password(let display):
                recognised = display
                password = ""
                stage = .password
            case .textCode(let display):
                recognised = display
                stage = .sendCode
            case .unknown(let display):
                recognised = display
                stage = .unknown
            }
        }
    }

    private func submitPassword() async {
        guard !password.isEmpty else {
            errorText = "Please enter your password."
            return
        }
        guard let token = requiredCaptchaToken() else { return }
        await run {
            try await auth.signInWithPassword(password, captchaToken: token)
        }
    }

    private func sendCodeFromPassword() async {
        guard let token = requiredCaptchaToken() else { return }
        await run {
            try await auth.sendCode(captchaToken: token)
            code = ""
            stage = .code
            startCooldown()
            invalidateCaptcha()
        }
    }

    private func submitSendCode() async {
        guard cooldown == 0 else { return }
        guard let token = requiredCaptchaToken() else { return }
        await run {
            try await auth.sendCode(captchaToken: token)
            code = ""
            stage = .code
            startCooldown()
            invalidateCaptcha()
        }
    }

    private func submitCode() async {
        await run {
            try await auth.verifyCode(code)
        }
    }

    private func submitStaff() async {
        guard !password.isEmpty else {
            errorText = "Please enter your password."
            return
        }
        guard let token = requiredCaptchaToken() else { return }
        await run {
            try await auth.signInStaff(email: email, password: password, captchaToken: token)
        }
    }

    private func requiredCaptchaToken() -> String? {
        #if DEBUG
        if UITestMode.isSignIn { return UITestMode.captchaToken }
        #endif
        if let captchaToken, !captchaToken.isEmpty { return captchaToken }
        errorText = SupabaseConfig.turnstileSiteKey == nil
            ? "The security check isn't available in this build, so signing in is turned off."
            : "Just finishing the security check — please try again in a moment."
        return nil
    }

    private func run(_ work: () async throws -> Void) async {
        guard !submitting else { return }
        submitting = true
        errorText = nil
        defer { submitting = false }
        do {
            try await work()
        } catch let failure as SignInFailure {
            errorText = failure.message
            invalidateCaptcha()
        } catch {
            errorText = "Something went wrong. Please try again."
            invalidateCaptcha()
        }
    }

    private func invalidateCaptcha() {
        captchaToken = nil
        captchaID += 1
    }

    private func startCooldown() {
        cooldownID += 1
        let id = cooldownID
        cooldown = 60
        Task {
            while cooldown > 0 {
                try? await Task.sleep(for: .seconds(1))
                guard id == cooldownID else { return }
                cooldown = max(0, cooldown - 1)
            }
        }
    }

    private func focus(for stage: Stage) -> Field? {
        switch stage {
        case .phone: .phone
        case .password: .password
        case .staff: .email
        case .code: .code
        case .sendCode, .unknown: nil
        }
    }

    private func announce(_ message: String?) {
        guard let message, !message.isEmpty else { return }
        AccessibilityNotification.Announcement(message).post()
    }

    private func labeledField(_ title: String, focused: Bool, @ViewBuilder content: () -> some View) -> some View {
        VStack(alignment: .leading, spacing: AppSpace.s1) {
            Text(title)
                .font(.subheadline.weight(.semibold))
                .foregroundStyle(AppColor.textPrimary)
            content()
                .font(.body)
                .appControlChrome(focused: focused)
        }
    }
}

/// Cream page with the flyer stripe across the top: 7pt on working screens,
/// 12pt on a hero screen. The checkerboard edge is gone (style board decision 4).
struct PaperScreen<Content: View>: View {
    var heroStripe = false
    /// Staff screens put the dog mark at the left of the stripe's row.
    var staffMark = false
    @ViewBuilder var content: () -> Content

    var body: some View {
        VStack(spacing: 0) {
            Group {
                if staffMark {
                    StaffBrandBar()
                } else {
                    BrandStripe(height: heroStripe ? 12 : 7)
                }
            }
            .padding(.horizontal, AppSpace.s2)
            .padding(.top, AppSpace.s1)
            ReadingScroll {
                VStack(alignment: .leading, spacing: AppSpace.s3) {
                    content()
                }
                .padding(.horizontal, AppSpace.s2)
                .padding(.vertical, AppSpace.s4)
                .frame(maxWidth: 480)
                .frame(maxWidth: .infinity)
            }
            .scrollBounceBehavior(.basedOnSize)
            .scrollDismissesKeyboard(.interactively)
        }
        .adaptiveScreen()
        .background(AppColor.surface.ignoresSafeArea())
    }
}

struct ErrorNote: View {
    let message: String

    var body: some View {
        Text(message)
            .font(.subheadline)
            .foregroundStyle(AppColor.destructive)
            .fixedSize(horizontal: false, vertical: true)
            .frame(maxWidth: .infinity, alignment: .leading)
            .padding(AppSpace.s2)
            .background(
                AppColor.destructiveSoft,
                in: RoundedRectangle(cornerRadius: AppRadius.card, style: .continuous)
            )
            .overlay(
                RoundedRectangle(cornerRadius: AppRadius.card, style: .continuous)
                    .strokeBorder(AppColor.separator, lineWidth: 1)
            )
            .appCardShadow()
            .accessibilityLabel("Problem. \(message)")
            .accessibilityAddTraits(.updatesFrequently)
    }
}

struct PrimaryButton: View {
    let title: String
    var busy = false
    var busyTitle = "Please wait"
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            HStack(spacing: AppSpace.s1) {
                if busy {
                    ProgressView()
                        .tint(AppColor.onAction)
                }
                Text(busy ? busyTitle : title)
            }
            .font(.body.weight(.semibold))
            .foregroundStyle(AppColor.onAction)
            .padding(.horizontal, AppSpace.s2)
            .frame(maxWidth: .infinity, minHeight: 44)
            .background(AppColor.actionYellow, in: Capsule())
        }
        .buttonStyle(.plain)
        .disabled(busy)
        .opacity(busy ? 0.7 : 1)
        .accessibilityLabel(busy ? busyTitle : title)
    }
}

struct TextLinkButtonStyle: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(.subheadline.weight(.semibold))
            .foregroundStyle(AppColor.accentBlueDeep)
            .underline()
            .frame(maxWidth: .infinity, minHeight: 44, alignment: .leading)
            .opacity(configuration.isPressed ? 0.6 : 1)
    }
}

struct TextLink: View {
    let title: String
    let destination: URL

    var body: some View {
        Link(destination: destination) {
            Text(title)
                .font(.body.weight(.semibold))
                .foregroundStyle(AppColor.accentBlueDeep)
                .underline()
                .frame(maxWidth: .infinity, minHeight: 44, alignment: .leading)
        }
    }
}

#Preview {
    SignInView(auth: AuthService(previewPhase: .signedOut))
}
