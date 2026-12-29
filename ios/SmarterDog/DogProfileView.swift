import PhotosUI
import SwiftUI

struct DogProfileView: View {
    let item: DogListItem
    var photoClient: DogPhotoClient?
    var dogsClient: (any SalonDogsClient)?
    /// Sample text for a SwiftUI preview. The live screen stays hidden until the column exists.
    var preferenceSample: String? = nil
    /// Reads the dogs again, so the list and a return to this page show the new photo.
    var onPhotoChanged: () -> Void = {}
    var onEdit: () -> Void

    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var settled = false
    @State private var picker: PhotosPickerItem?
    @State private var photoPath: String?
    @State private var photoError: String?
    @State private var preference = ""
    @State private var preferenceNote: String?
    @State private var savingPreference = false

    var body: some View {
        ReadingScroll {
            AdaptivePair(spacing: V2Space.section) {
                VStack(alignment: .center, spacing: V2Space.section) {
                    polaroid
                    // Read first, though the facts beside it sit higher on the screen.
                    PageTitle(text: item.name, centered: true)
                        .accessibilitySortPriority(1)
                }
                .padding(.horizontal, V2Space.side)
            } second: {
                VStack(alignment: .center, spacing: V2Space.section) {
                    facts
                    if showsPreferences {
                        preferences
                    }
                    if let photoError {
                        Text(photoError)
                            .font(V2Font.meta)
                            .foregroundStyle(V2Color.cancelledInk)
                    }
                }
                .padding(.horizontal, V2Space.side)
            }

            .padding(.bottom, 32)
        }
        .adaptiveScreen(paired: true)
        .background(V2Color.paper.ignoresSafeArea())
        .toolbar {
            ToolbarItem(placement: .primaryAction) {
                Button("Edit", systemImage: "pencil", action: onEdit)
            }
        }
        .onChange(of: item.photoPath) { _, path in photoPath = path }
        .onAppear {
            photoPath = item.photoPath
            preference = GroomPreferences.clipped(preferenceSample ?? item.groomPreference ?? "")
            if reduceMotion { settled = true }
            else { withAnimation(.timingCurve(0.2, 0.9, 0.3, 1.25, duration: 0.52)) { settled = true } }
        }
    }

    private var polaroid: some View {
        VStack(spacing: 8) {
            TapedPolaroid(
                path: photoPath,
                initial: String(item.name.prefix(1)),
                mount: 232,
                caption: GroomPreferences.script(sex: item.sex),
                settled: settled,
                reduceMotion: reduceMotion
            )
            if photoClient != nil {
                PhotosPicker(selection: $picker, matching: .images) { [hasPhoto = photoPath != nil] in
                    Text(hasPhoto ? "Change photo" : "Add a photo")
                        .font(V2Font.link)
                        .foregroundStyle(V2Color.brandBlue)
                        .frame(minHeight: 44)
                }
                .onChange(of: picker) { _, item in
                    guard let item else { return }
                    Task {
                        await save(item)
                        // Cleared so the same photo can be chosen again after a failure.
                        picker = nil
                    }
                }
            }
        }
        .frame(maxWidth: .infinity)
    }

    private var facts: some View {
        VStack(spacing: 4) {
            HStack(spacing: 8) {
                V2SizeChip(letter: item.sizeLetter)
                Text(factLine)
                    .font(V2Font.metaSemi)
                    .foregroundStyle(V2Color.inkSoft)
            }
            // One item: the chip and the line would otherwise say the size twice.
            .accessibilityElement(children: .ignore)
            .accessibilityLabel(item.spokenFacts(factLine))
            if let last = item.lastVisitText {
                Text("Last visit \(last)")
                    .font(V2Font.metaSemi)
                    .foregroundStyle(V2Color.muted)
            }
        }
        .frame(maxWidth: .infinity)
    }

    private var factLine: String {
        var parts: [String] = []
        if let letter = item.sizeLetter {
            let word = letter == "S" ? "Small" : letter == "M" ? "Medium" : "Large"
            parts.append(item.breed.isEmpty ? word : "\(word) \(item.breed.lowercased())")
        } else if !item.breed.isEmpty {
            parts.append(item.breed)
        }
        return parts.joined(separator: " · ")
    }

    private var showsPreferences: Bool {
        CustomerFeature.groomPreferencesEnabled || preferenceSample != nil
    }

    private var preferences: some View {
        VStack(alignment: .leading, spacing: 10) {
            V2Label(text: GroomPreferences.sectionTitle(sex: item.sex))
            VStack(alignment: .leading, spacing: 8) {
                TextField("How they like it", text: $preference, axis: .vertical)
                    .font(V2Font.body)
                    .lineLimit(3...8)
                    .onChange(of: preference) { _, newValue in
                        let clipped = GroomPreferences.clipped(newValue)
                        if clipped != newValue { preference = clipped }
                    }
                HStack {
                    Text(GroomPreferences.counter(preference))
                        .font(V2Font.meta)
                        .foregroundStyle(V2Color.muted)
                    Spacer()
                    if CustomerFeature.groomPreferencesEnabled {
                        Button(savingPreference ? "Saving" : "Save") {
                            Task { await savePreference() }
                        }
                        .font(V2Font.link)
                        .foregroundStyle(V2Color.brandBlue)
                        .disabled(savingPreference)
                    }
                }
                if let preferenceNote {
                    Text(preferenceNote)
                        .font(V2Font.meta)
                        .foregroundStyle(V2Color.inkSoft)
                }
            }
            .v2Card()
        }
    }

    private func savePreference() async {
        guard CustomerFeature.groomPreferencesEnabled, let dogsClient else { return }
        savingPreference = true
        defer { savingPreference = false }
        do {
            let saved = try await dogsClient.saveGroomPreferences(
                dogId: item.id,
                text: GroomPreferences.clipped(preference)
            )
            preference = GroomPreferences.clipped(saved)
            preferenceNote = nil
        } catch {
            preferenceNote = "We couldn't save that. Check your connection and try again."
        }
    }

    private func save(_ item: PhotosPickerItem) async {
        guard let photoClient else { return }
        guard let data = try? await item.loadTransferable(type: Data.self) else {
            photoError = "That photo couldn't be used. Try another one."
            return
        }
        switch await photoClient.replace(dogId: self.item.id, imageData: data, previousPath: photoPath) {
        case .success(let path):
            photoPath = path
            photoError = nil
            onPhotoChanged()
        case .failure(let error):
            photoError = error.message
        }
    }
}

#Preview("Bramble") {
    NavigationStack {
        DogProfileView(
            item: DogListItem(
                id: "bramble",
                name: "Bramble",
                breed: "Cockapoo",
                sizeLetter: "M",
                sizeNote: nil,
                draft: DogDraft(),
                photoPath: nil,
                sex: "female",
                groomPreference: nil,
                lastVisitText: "11 November"
            ),
            preferenceSample: "A little shy with the dryer. Tangles behind the ears and on the legs. Slightly shorter on the body, a rounder face, no bow.",
            onEdit: {}
        )
    }
}
