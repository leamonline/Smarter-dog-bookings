import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { PhotoUploadModal } from "./PhotoUploadModal";

vi.mock("../../utils/imageResize.js", () => ({
  resizeImage: vi.fn(async () => new Blob(["preview"], { type: "image/webp" })),
}));

it("rejects document previews and releases the image URL when removed", async () => {
  const createObjectURL = vi.fn(() => "blob:photo");
  const revokeObjectURL = vi.fn();
  class PreviewURL extends URL {
    static createObjectURL = createObjectURL;
    static revokeObjectURL = revokeObjectURL;
  }
  vi.stubGlobal("URL", PreviewURL);
  try {
    render(<PhotoUploadModal sizeTheme={{ primary: "#000" }} onClose={vi.fn()} />);
    const input = document.querySelector('input[type="file"]');
    const select = (type) => fireEvent.change(input, {
      target: { files: [new File(["fixture"], "photo", { type })] },
    });
    select("image/svg+xml");
    expect(createObjectURL).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Save Photo" })).toBeDisabled();
    select("image/jpeg");
    expect(await screen.findByAltText("Preview")).toHaveAttribute("src", "blob:photo");
    fireEvent.click(screen.getByRole("button", { name: "Remove selected photo" }));
    expect(revokeObjectURL).toHaveBeenCalledWith("blob:photo");
  } finally {
    vi.unstubAllGlobals();
  }
});
