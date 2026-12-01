import SwiftUI
import Supabase

/// The customer's own dog photo. Upload goes to the private `dog-photos` bucket,
/// then `set_customer_dog_photo` points the dog at it. Display downloads the object.

/// A photo that did not save. `Result` needs an `Error` here; a plain string does not compile.
struct DogPhotoFailure: Error, Equatable, Sendable {
    var message: String
}

final class DogPhotoClient: Sendable {
    static let shared: DogPhotoClient? = SalonClient.shared.map(DogPhotoClient.init)

    private let supabase: SupabaseClient
    private let bucket = "dog-photos"

    init(supabase: SupabaseClient) {
        self.supabase = supabase
    }

    func image(at path: String) async -> Image? {
        do {
            let data = try await supabase.storage.from(bucket).download(path: path)
            guard let uiImage = UIImage(data: data) else { return nil }
            return Image(uiImage: uiImage)
        } catch {
            return nil
        }
    }

    /// Replaces the dog's photo. Returns the new path, or a message when it did not save.
    func replace(dogId: String, imageData: Data, previousPath: String?) async -> Result<String, DogPhotoFailure> {
        guard let jpeg = Self.jpeg(imageData) else {
            return .failure(DogPhotoFailure(message: "That photo couldn't be used. Try another one."))
        }
        let path = "\(dogId)/\(UUID().uuidString.lowercased()).jpg"
        do {
            _ = try await supabase.storage.from(bucket).upload(
                path,
                data: jpeg,
                options: FileOptions(contentType: "image/jpeg", upsert: false)
            )
        } catch {
            return .failure(DogPhotoFailure(message: "We couldn't upload that photo. Check your connection and try again."))
        }
        do {
            try await supabase.rpc(
                "set_customer_dog_photo",
                params: SetPhotoParams(p_dog_id: dogId, p_photo_path: path)
            ).execute()
        } catch {
            _ = try? await supabase.storage.from(bucket).remove(paths: [path])
            return .failure(DogPhotoFailure(message: "We couldn't save that photo. Try again."))
        }
        if let previousPath, previousPath != path {
            _ = try? await supabase.storage.from(bucket).remove(paths: [previousPath])
        }
        return .success(path)
    }

    private struct SetPhotoParams: Encodable {
        var p_dog_id: String
        var p_photo_path: String
    }

    /// JPEG under the bucket's 2 MB limit, with the longest side at most 1600pt.
    private static func jpeg(_ data: Data) -> Data? {
        guard let image = UIImage(data: data) else { return nil }
        let maxSide: CGFloat = 1600
        let size = image.size
        let scale = min(1, maxSide / max(size.width, size.height))
        let target = CGSize(width: size.width * scale, height: size.height * scale)
        let renderer = UIGraphicsImageRenderer(size: target)
        let drawn = renderer.image { _ in
            image.draw(in: CGRect(origin: .zero, size: target))
        }
        return drawn.jpegData(compressionQuality: 0.85)
    }
}
