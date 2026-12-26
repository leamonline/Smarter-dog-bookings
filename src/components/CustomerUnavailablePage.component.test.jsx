import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CustomerUnavailablePage } from "./CustomerUnavailablePage.jsx";

describe("CustomerUnavailablePage", () => {
  it("offers WhatsApp and email without writing the phone number out", () => {
    const { container } = render(<CustomerUnavailablePage />);
    expect(screen.getByRole("link", { name: "Message us on WhatsApp" }))
      .toHaveAttribute("href", "https://wa.me/447873329440");
    expect(screen.getByRole("link", { name: /^Email / })).toBeInTheDocument();
    expect(container.textContent).not.toMatch(/7873\s?329440/);
  });
});
