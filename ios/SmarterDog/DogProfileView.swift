import PhotosUI
import SwiftUI

struct DogProfileView: View {
    let item: DogListItem
    var photoClient: DogPhotoClient?
    var onEdit: () -> Void

    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.dismiss) private var dismiss
    @State private var settled = false
    @State private var picker: PhotosPickerItem?
    @State private var photoPath: String?
    @State private var photoError: String?

    var body: some View {
        ScrollView {
            VStack(spacing: V2Space.section) {
                polaroid
                PageTitle(text: item.name, centered: true)
                facts
                if !item.careNotes.isEmpty {
                    notes
                }
                if let photoError {
                    Text(photoError)
                        .font(V2Font.meta)
                        .foregroundStyle(V2Color.cancelledInk)
                }
            }
            .padding(.horizontal, V2Space.side)
            .padding(.bottom, 32)
        }
        .background(V2Color.paper.ignoresSafeArea())
        .navigationBarBackButtonHidden(true)
        .toolbar {
            ToolbarItem(placement: .topBarLeading) {
                Button { dismiss() } label: {
                    HStack(spacing: 4) {
                        Image(systemName: "chevron.left")
                        Text("Dogs")
                    }
                    .font(V2Font.nav)
                    .foregroundStyle(V2Color.brandBlue)
                }
                .accessibilityLabel("Back")
            }
            ToolbarItem(placement: .topBarTrailing) {
                Button("Edit", action: onEdit)
                    .font(V2Font.nav)
                    .foregroundStyle(V2Color.brandBlue)
            }
        }
        .onAppear {
            photoPath = item.photoPath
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
                caption: CareNotes.script(sex: item.sex),
                settled: settled,
                reduceMotion: reduceMotion
            )
            if photoClient != nil {
                PhotosPicker(selection: $picker, matching: .images) {
                    Text(photoPath == nil ? "Add a photo" : "Change photo")
                        .font(V2Font.link)
                        .foregroundStyle(V2Color.brandBlue)
                        .frame(minHeight: 44)
                }
                .onChange(of: picker) { _, item in
                    guard let item else { return }
                    Task { await save(item) }
                }
            }
        }
        .frame(maxWidth: .infinity)
    }

    private var facts: some View {
        VStack(spacing: 4) {
            HStack(spacing: 8) {
                SizeChip(letter: item.sizeLetter)
                Text(factLine)
                    .font(V2Font.metaSemi)
                    .foregroundStyle(V2Color.inkSoft)
            }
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

    private var notes: some View {
        VStack(alignment: .leading, spacing: 10) {
            V2Label(text: CareNotes.sectionTitle(sex: item.sex))
            VStack(spacing: 0) {
                ForEach(Array(item.careNotes.enumerated()), id: \.element.id) { index, note in
                    NoteRow(mascot: note.mascot, line: note.shortLine, fullNote: note.fullNote)
                    if index < item.careNotes.count - 1 {
                        Rectangle().fill(V2Color.paperLine).frame(height: 1)
                    }
                }
            }
            .v2Card()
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
        case .failure(let message):
            photoError = message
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
                careNotes: [
                    CareNoteLine(mascot: "MascotGentleHandling", shortLine: "Shy with the dryer", fullNote: "A little shy with the dryer, so please go gently."),
                    CareNoteLine(mascot: "MascotBathDeshed", shortLine: "Tangles behind ears & legs", fullNote: "Soft fleece coat. Tangles easily behind the ears and on the legs."),
                    CareNoteLine(mascot: "MascotFullGroom", shortLine: "Shorter body, rounder face, no bow", fullNote: "Slightly shorter on the body, a rounder face. No bow."),
                ],
                lastVisitText: "11 November"
            ),
            onEdit: {}
        )
    }
}
