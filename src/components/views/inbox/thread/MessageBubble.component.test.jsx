import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, afterEach } from "vitest";
import { INGEST_GRACE_MS, MEDIA_ID_LIFETIME_MS } from "./mediaLoad";
import { MessageBubble } from "./MessageBubble.jsx";

const invoke = vi.hoisted(() => vi.fn());

vi.mock("../../../../supabase/client", () => ({
  supabase: {
    functions: { invoke },
    auth: { refreshSession: () => Promise.resolve({ data: { session: null }, error: null }) },
    storage: {
      from: () => ({
        createSignedUrl: (path) =>
          path.includes("broken")
            ? Promise.resolve({ data: null, error: { message: "object not found" } })
            : Promise.resolve({
                data: { signedUrl: `https://signed.example/${path}` },
                error: null,
              }),
      }),
    },
  },
}));

const base = {
  id: "x",
  channel: "whatsapp",
  sent_at: "2026-06-01T09:32:00Z",
  status: "sent",
};

describe("MessageBubble — special message rendering", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("shows a 'WhatsApp · day · time · status' meta line (not the old 'WA' chip)", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-06-01T12:00:00Z"));
    const { container } = render(
      <MessageBubble
        message={{ ...base, direction: "outbound", content: "All booked in!", status: "delivered" }}
      />,
    );
    expect(container.textContent).toContain("WhatsApp");
    expect(container.textContent).toContain("Today");
    expect(container.textContent).toContain("Delivered");
  });

  it("hides the uninformative bare 'sent' status (only surfaces delivered / read / failed)", () => {
    const { container } = render(
      <MessageBubble message={{ ...base, direction: "outbound", content: "On my way", status: "sent" }} />,
    );
    expect(container.textContent).toContain("WhatsApp");
    expect(container.textContent).not.toContain(" · sent");
  });

  it("renders a flow/book_entry message as the customer-facing body, never the raw code", () => {
    const { container } = render(
      <MessageBubble
        message={{
          ...base,
          direction: "outbound",
          content: "[flow:1771222127176573] Lovely 🐾 here's the link",
        }}
      />,
    );
    expect(container.textContent).toContain("Lovely");
    expect(screen.getByText("Sent: booking form")).toBeInTheDocument();
    expect(container.textContent).not.toContain("[flow:");
  });

  it("renders a template send as a friendly bubble, never the raw [template:…] string", () => {
    const { container } = render(
      <MessageBubble
        message={{
          ...base,
          direction: "outbound",
          content: "[template:ready_for_collection_v1] Cooper · 10",
        }}
      />,
    );

    // One line: the friendly label and "sent"…
    expect(screen.getByText("Ready for collection")).toBeInTheDocument();
    expect(container.textContent).toContain("Ready for collection sent");
    // …and Show reveals the actual message the customer received…
    const show = screen.getByRole("button", { name: /^Show/ });
    expect(show).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(show);
    expect(show).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText(/ready for collection in 10 mins/)).toBeVisible();
    // …with no internal placeholder syntax leaking through.
    expect(container.textContent).not.toContain("[template:");
  });

  it("renders an unknown template id with the tidy fallback label", () => {
    const { container } = render(
      <MessageBubble
        message={{ ...base, direction: "outbound", content: "[template:mystery_v9] A · B" }}
      />,
    );
    expect(screen.getByText("Template message")).toBeInTheDocument();
    expect(container.textContent).toContain("Template message sent");
    expect(container.textContent).not.toContain("[template:");
  });

  it("renders a reaction as a muted 'Reacted' line, not the raw [reaction…] string", () => {
    const { container } = render(
      <MessageBubble
        message={{
          ...base,
          direction: "inbound",
          content: "[reaction message — no text content]",
        }}
      />,
    );
    expect(screen.getByText("Reacted")).toBeInTheDocument();
    expect(container.textContent).not.toContain("[reaction");
    expect(container.textContent).not.toContain("no text content");
  });

  it("shows the reaction emoji when the content carries one", () => {
    render(
      <MessageBubble
        message={{ ...base, direction: "inbound", content: "[reaction 👍]" }}
      />,
    );
    expect(screen.getByText("👍")).toBeInTheDocument();
  });

  it("renders from the reaction_emoji column (the post-ingestion shape)", () => {
    const { container } = render(
      <MessageBubble
        message={{
          ...base,
          direction: "inbound",
          content: "Reacted ❤️",
          reaction_emoji: "❤️",
        }}
      />,
    );
    expect(screen.getByText("Reacted")).toBeInTheDocument();
    expect(screen.getByText("❤️")).toBeInTheDocument();
    // It's the lightweight line, not a bubble — no channel chip.
    expect(container.textContent).not.toContain("WA");
  });

  it("prefers the reaction_emoji column over an emoji in the content string", () => {
    render(
      <MessageBubble
        message={{
          ...base,
          direction: "inbound",
          content: "[reaction 👍]",
          reaction_emoji: "❤️",
        }}
      />,
    );
    expect(screen.getByText("❤️")).toBeInTheDocument();
    expect(screen.queryByText("👍")).not.toBeInTheDocument();
  });

  it("breaks a long unbroken URL so the bubble never outgrows the thread", () => {
    // A customer-portal link is one unbroken 100+ character word. As a flex
    // item the bubble's minimum width is its min-content width, which for
    // that word is the whole URL — wider than a phone — unless the wrap
    // rule is one that adds break points to min-content sizing.
    const url = `https://smarterdog.vercel.app/customer/${"a".repeat(80)}/manage`;
    expect(url.length).toBeGreaterThanOrEqual(120);
    const { container } = render(
      <MessageBubble
        message={{ ...base, direction: "outbound", content: `Manage it all at ${url} — or just message us.` }}
      />,
    );
    const bubble = container.firstChild.firstChild;
    expect(bubble.className).toContain("wrap-anywhere");
    expect(bubble.className).toContain("min-w-0");
    expect(bubble.textContent).toContain(url);
  });

  it("wraps template and system bodies the same way, since both shrink to the same line", () => {
    const url = `https://smarterdog.vercel.app/customer/${"b".repeat(80)}`;
    for (const content of [`[template:some_new_template] ${url}`, `[flow:1771222127176573] ${url}`]) {
      const { unmount } = render(
        <MessageBubble message={{ ...base, direction: "outbound", content }} />,
      );
      const body = screen.getByText(url, { exact: false });
      expect(body.className, content).toContain("wrap-anywhere");
      unmount();
    }
  });

  it("writes a staff message on charcoal with You, the time and its delivery", () => {
    const { container } = render(
      <MessageBubble message={{ ...base, direction: "outbound", content: "See you at 10", status: "read", sent_at: "2026-12-08T19:05:00Z" }} />,
    );
    const bubble = container.firstChild.firstChild;
    expect(bubble.className).toContain("bg-brand-ink");
    expect(bubble.className).toContain("text-white");
    expect(bubble.textContent).toContain("You · 19:05 · Read");
  });

  it("leaves a plain text message exactly as-is", () => {
    render(
      <MessageBubble
        message={{ ...base, direction: "inbound", content: "Can I move Cooper to Tuesday?" }}
      />,
    );
    expect(screen.getByText("Can I move Cooper to Tuesday?")).toBeInTheDocument();
  });

  it("renders an inbound reminder 'Confirm' reply as a celebratory sticker", () => {
    const { container } = render(
      <MessageBubble message={{ ...base, direction: "inbound", content: "Confirm" }} />,
    );
    expect(screen.getByText(/I'll be there, see you soon!/i)).toBeInTheDocument();
    expect(container.textContent).toContain("Confirmed");
    // The bare "Confirm" text isn't shown as a plain bubble.
    expect(screen.queryByText("Confirm")).not.toBeInTheDocument();
  });

  it("does not stickerise an OUTBOUND 'Confirm' (only inbound customer replies)", () => {
    render(
      <MessageBubble message={{ ...base, direction: "outbound", content: "Confirm" }} />,
    );
    expect(screen.queryByText(/see you soon/i)).not.toBeInTheDocument();
    expect(screen.getByText("Confirm")).toBeInTheDocument();
  });

  it("renders an inbound photo as a friendly chip, not the raw placeholder", () => {
    const { container } = render(
      <MessageBubble
        message={{
          ...base,
          direction: "inbound",
          content: "[image message — no text content]",
        }}
      />,
    );
    expect(screen.getByText("Photo")).toBeInTheDocument();
    expect(container.textContent).toContain("📷");
    expect(container.textContent).not.toContain("no text content");
    expect(container.textContent).not.toContain("[image");
  });

  it("renders the actual photo inline when the media has been stored", async () => {
    render(
      <MessageBubble
        message={{
          ...base,
          direction: "inbound",
          content: "[image message — no text content]",
          media_path: "conv-1/msg-1.jpg",
          media_mime: "image/jpeg",
        }}
      />,
    );
    const img = await screen.findByRole("img", { name: /photo from customer/i });
    expect(img).toHaveAttribute("src", "https://signed.example/conv-1/msg-1.jpg");
    // The placeholder chip is replaced by the real photo.
    expect(screen.queryByText("Photo")).not.toBeInTheDocument();
  });

  it("shows the caption under the photo when the customer typed one", async () => {
    render(
      <MessageBubble
        message={{
          ...base,
          direction: "inbound",
          content: "Bella after her groom",
          media_path: "conv-1/msg-2.jpg",
          media_mime: "image/jpeg",
        }}
      />,
    );
    await screen.findByRole("img", { name: /photo from customer/i });
    expect(screen.getByText("Bella after her groom")).toBeInTheDocument();
  });

  it("falls back to the friendly chip when the stored photo can't be signed", async () => {
    const { container } = render(
      <MessageBubble
        message={{
          ...base,
          direction: "inbound",
          content: "[image message — no text content]",
          media_path: "conv-1/broken.jpg",
          media_mime: "image/jpeg",
        }}
      />,
    );
    expect(await screen.findByText("Photo")).toBeInTheDocument();
    expect(container.textContent).toContain("📷");
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  // A signed link expires after an hour, and the image is lazy-loaded, so a
  // photo further up a long thread can be fetched only after its link died.
  it("falls back to the friendly chip when the photo won't load", async () => {
    const { container } = render(
      <MessageBubble
        message={{
          ...base,
          direction: "inbound",
          content: "[image message — no text content]",
          media_path: "conv-1/expired.jpg",
          media_mime: "image/jpeg",
        }}
      />,
    );
    fireEvent.error(await screen.findByRole("img", { name: /photo from customer/i }));
    expect(screen.getByText("Photo")).toBeInTheDocument();
    expect(container.textContent).toContain("📷");
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(screen.queryByTitle("Open full size")).not.toBeInTheDocument();
  });

  it("plays a stored customer video inline instead of the chip", async () => {
    render(
      <MessageBubble
        message={{
          ...base,
          direction: "inbound",
          content: "[video message — no text content]",
          media_path: "conv-1/msg-3.mp4",
          media_mime: "video/mp4",
        }}
      />,
    );
    const video = await screen.findByLabelText(/video from customer/i);
    expect(video.tagName).toBe("VIDEO");
    expect(video).toHaveAttribute("controls");
    // The source is the signed link; the fragment only asks Safari to paint
    // the first frame, and is never sent to Storage.
    expect(video.getAttribute("src")).toMatch(/^https:\/\/signed\.example\/conv-1\/msg-3\.mp4#t=/);
    // Only the header is fetched up front, not the whole file per bubble.
    expect(video).toHaveAttribute("preload", "metadata");
    expect(screen.queryByText("Video")).not.toBeInTheDocument();
  });

  it("shows the caption under the video when the customer typed one", async () => {
    render(
      <MessageBubble
        message={{
          ...base,
          direction: "inbound",
          content: "Zoomies after the groom",
          media_path: "conv-1/msg-4.mp4",
          media_mime: "video/mp4",
        }}
      />,
    );
    await screen.findByLabelText(/video from customer/i);
    expect(screen.getByText("Zoomies after the groom")).toBeInTheDocument();
  });

  it("falls back to the video chip when the stored video can't be signed", async () => {
    const { container } = render(
      <MessageBubble
        message={{
          ...base,
          direction: "inbound",
          content: "[video message — no text content]",
          media_path: "conv-1/broken.mp4",
          media_mime: "video/mp4",
        }}
      />,
    );
    expect(await screen.findByText("Video")).toBeInTheDocument();
    expect(container.textContent).toContain("🎬");
    expect(container.querySelector("video")).toBeNull();
  });

  // An expired link, a deleted file or a format the browser can't play all
  // surface as an error on the element.
  it("falls back to the video chip when the video won't play", async () => {
    const { container } = render(
      <MessageBubble
        message={{
          ...base,
          direction: "inbound",
          content: "[video message — no text content]",
          media_path: "conv-1/expired.mp4",
          media_mime: "video/mp4",
        }}
      />,
    );
    fireEvent.error(await screen.findByLabelText(/video from customer/i));
    expect(screen.getByText("Video")).toBeInTheDocument();
    expect(container.textContent).toContain("🎬");
    expect(container.querySelector("video")).toBeNull();
  });

  it("keeps the plain video chip when nothing has been stored yet", () => {
    const { container } = render(
      <MessageBubble
        message={{
          ...base,
          direction: "inbound",
          content: "[video message — no text content]",
          media_path: null,
          media_mime: null,
        }}
      />,
    );
    expect(screen.getByText("Video")).toBeInTheDocument();
    expect(container.querySelector("video")).toBeNull();
  });

  it("plays a stored voice note inline instead of the chip", async () => {
    render(
      <MessageBubble
        message={{
          ...base,
          direction: "inbound",
          content: "[audio message — no text content]",
          media_path: "conv-1/msg-5.ogg",
          media_mime: "audio/ogg; codecs=opus",
        }}
      />,
    );
    const audio = await screen.findByLabelText(/voice message from customer/i);
    expect(audio.tagName).toBe("AUDIO");
    expect(audio).toHaveAttribute("controls");
    expect(audio).toHaveAttribute("src", "https://signed.example/conv-1/msg-5.ogg");
    expect(audio).toHaveAttribute("preload", "metadata");
    expect(screen.queryByText("Voice message")).not.toBeInTheDocument();
  });

  // Older Safari can't decode Ogg/Opus; an expired link fails the same way.
  it("falls back to the voice-message chip when the voice note won't play", async () => {
    const { container } = render(
      <MessageBubble
        message={{
          ...base,
          direction: "inbound",
          content: "[audio message — no text content]",
          media_path: "conv-1/expired.ogg",
          media_mime: "audio/ogg",
        }}
      />,
    );
    fireEvent.error(await screen.findByLabelText(/voice message from customer/i));
    expect(screen.getByText("Voice message")).toBeInTheDocument();
    expect(container.textContent).toContain("🎙️");
    expect(container.querySelector("audio")).toBeNull();
  });

  describe("loading media that wasn't stored at ingest", () => {
    const unstoredVideo = {
      ...base,
      id: "msg-video",
      direction: "inbound",
      content: "[video message — no text content]",
      sent_at: "2026-12-02T13:25:00Z",
      media_path: null,
      media_mime: null,
    };

    afterEach(() => {
      invoke.mockReset();
    });

    // Real timers keep findBy* polling; only Date is faked.
    function at(iso) {
      vi.useFakeTimers({ toFake: ["Date"] });
      vi.setSystemTime(new Date(iso));
    }

    it("offers a Load button within WhatsApp's 7 days and plays the video once fetched", async () => {
      at("2026-12-04T11:00:00Z");
      invoke.mockResolvedValueOnce({
        data: { ok: true, media_path: "conv-1/msg-video.mp4", media_mime: "video/mp4" },
        error: null,
      });
      render(<MessageBubble message={unstoredVideo} />);

      fireEvent.click(screen.getByRole("button", { name: "Load video" }));

      const video = await screen.findByLabelText(/video from customer/i);
      expect(video.getAttribute("src")).toMatch(/^https:\/\/signed\.example\/conv-1\/msg-video\.mp4/);
      expect(invoke).toHaveBeenCalledWith("whatsapp-media", { body: { message_id: "msg-video" } });
      expect(screen.queryByRole("button", { name: "Load video" })).not.toBeInTheDocument();
    });

    it("explains a refusal in plain words and drops the button when retrying can't help", async () => {
      at("2026-12-04T11:00:00Z");
      invoke.mockResolvedValueOnce({
        data: null,
        error: {
          message: "Edge Function returned a non-2xx status code",
          context: {
            status: 413,
            json: () => Promise.resolve({ error: "Media 9 is 60.0 MB, over the cap", reason: "too_large" }),
          },
        },
      });
      render(<MessageBubble message={unstoredVideo} />);

      fireEvent.click(screen.getByRole("button", { name: "Load video" }));

      expect(await screen.findByRole("alert")).toHaveTextContent(/too big to show here/i);
      // Never the raw server text, which carries Meta's media id.
      expect(screen.queryByText(/Media 9/)).not.toBeInTheDocument();
      expect(screen.queryByRole("button", { name: "Load video" })).not.toBeInTheDocument();
      expect(screen.getByText("Video")).toBeInTheDocument();
    });

    it("keeps the button for another try after a temporary failure", async () => {
      at("2026-12-04T11:00:00Z");
      invoke.mockResolvedValueOnce({
        data: null,
        error: {
          message: "Edge Function returned a non-2xx status code",
          context: { status: 502, json: () => Promise.resolve({ reason: "storage_failed" }) },
        },
      });
      render(<MessageBubble message={unstoredVideo} />);

      fireEvent.click(screen.getByRole("button", { name: "Load video" }));

      expect(await screen.findByRole("alert")).toHaveTextContent(/try again/i);
      expect(screen.getByRole("button", { name: "Load video" })).toBeEnabled();
    });

    // The webhook's own save takes seconds; a button in that window would
    // flash up and vanish as the player replaces it.
    it("waits 2 minutes before offering Load, then offers it without a re-render", () => {
      vi.useFakeTimers({ toFake: ["Date", "setTimeout", "clearTimeout"] });
      vi.setSystemTime(new Date("2026-12-04T11:00:30Z"));
      render(<MessageBubble message={{ ...unstoredVideo, sent_at: "2026-12-04T11:00:00Z" }} />);

      expect(screen.getByText("Video")).toBeInTheDocument();
      expect(screen.queryByRole("button")).not.toBeInTheDocument();

      act(() => {
        vi.advanceTimersByTime(89_000);
      });
      expect(screen.queryByRole("button")).not.toBeInTheDocument();

      act(() => {
        vi.advanceTimersByTime(1_000);
      });
      expect(screen.getByRole("button", { name: "Load video" })).toBeInTheDocument();

      act(() => {
        vi.advanceTimersByTime(MEDIA_ID_LIFETIME_MS - INGEST_GRACE_MS);
      });
      expect(screen.queryByRole("button")).not.toBeInTheDocument();
      expect(screen.getByText(/no longer available from WhatsApp/i)).toBeInTheDocument();
    });

    function justBeforeExpiry() {
      vi.useFakeTimers({ toFake: ["Date", "setTimeout", "clearTimeout"] });
      vi.setSystemTime(new Date("2026-12-09T13:24:59.999Z"));
      return render(<MessageBubble message={unstoredVideo} />);
    }

    it("replaces Load with the expiry note at exactly 7 days in an open thread", () => {
      justBeforeExpiry();
      expect(screen.getByRole("button", { name: "Load video" })).toBeInTheDocument();
      expect(screen.queryByText(/no longer available/i)).not.toBeInTheDocument();

      act(() => {
        vi.advanceTimersByTime(1);
      });
      expect(screen.queryByRole("button")).not.toBeInTheDocument();
      expect(screen.getByText("Video")).toBeInTheDocument();
      expect(screen.getByText(/no longer available from WhatsApp/i)).toBeInTheDocument();
      expect(vi.getTimerCount()).toBe(0);
    });

    it("keeps a video loaded in the open thread when WhatsApp expires its copy", async () => {
      justBeforeExpiry();
      invoke.mockResolvedValueOnce({
        data: { ok: true, media_path: "conv-1/msg-video.mp4", media_mime: "video/mp4" },
        error: null,
      });
      await act(async () => {
        fireEvent.click(screen.getByRole("button", { name: "Load video" }));
      });
      const player = screen.getByLabelText(/video from customer/i);
      act(() => {
        vi.advanceTimersByTime(1);
      });
      expect(player).toBeInTheDocument();
      expect(screen.queryByText(/no longer available/i)).not.toBeInTheDocument();
    });

    it("clears the expiry timer when the bubble unmounts", () => {
      const { unmount } = justBeforeExpiry();
      expect(vi.getTimerCount()).toBe(1);
      unmount();
      expect(vi.getTimerCount()).toBe(0);
    });

    it("offers no button once the media has expired on WhatsApp, and says what to do", () => {
      at("2026-12-10T11:00:00Z");
      render(<MessageBubble message={unstoredVideo} />);
      expect(screen.getByText("Video")).toBeInTheDocument();
      expect(screen.queryByRole("button")).not.toBeInTheDocument();
      expect(
        screen.getByText("No longer available from WhatsApp. Ask the customer to send it again."),
      ).toBeInTheDocument();
    });

    it("says nothing about expiry while the attachment can still be loaded", () => {
      at("2026-12-04T11:00:00Z");
      render(<MessageBubble message={unstoredVideo} />);
      expect(screen.queryByText(/no longer available/i)).not.toBeInTheDocument();
    });

    // Documents are never fetched, so the note would wrongly imply they once could be.
    it("says nothing about expiry on an old attachment type the inbox never fetches", () => {
      at("2026-12-10T11:00:00Z");
      render(
        <MessageBubble
          message={{ ...unstoredVideo, content: "[document message — no text content]" }}
        />,
      );
      expect(screen.queryByText(/no longer available/i)).not.toBeInTheDocument();
    });

    it("labels the button for the kind of attachment", () => {
      at("2026-12-04T11:00:00Z");
      render(
        <MessageBubble
          message={{ ...unstoredVideo, content: "[audio message — no text content]" }}
        />,
      );
      expect(screen.getByRole("button", { name: "Load voice message" })).toBeInTheDocument();
    });
  });

  it("keeps diagnostic text in the Details disclosure", () => {
    render(
      <MessageBubble
        message={{
          ...base,
          direction: "outbound",
          content: "Hi Sarah, Bella is booked in.",
          status: "failed",
          error_message: "Meta rejected this template",
        }}
      />,
    );

    expect(screen.getByRole("alert")).toHaveTextContent("WhatsApp didn't deliver this message.");
    expect(screen.getByText("Meta rejected this template").closest("details")).not.toHaveAttribute("open");
    fireEvent.click(screen.getByText("Details"));
    expect(screen.getByText("Meta rejected this template").closest("details")).toHaveAttribute("open");
  });

  it("confirms before creating a new send and marks the original attempt", async () => {
    const failedMessage = {
      ...base,
      id: "failed-1",
      direction: "outbound",
      content: "See you Tuesday",
      status: "failed",
      error_message: "Meta callback timed out",
      sent_at: "2026-08-02T09:00:00Z",
    };
    const onRetry = vi.fn().mockResolvedValue({ ok: true });

    render(<MessageBubble message={failedMessage} onRetry={onRetry} conversation={{ last_inbound_at: new Date().toISOString() }} />);
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(onRetry).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Send again" }));

    await screen.findByText("Original send failed · Sent again successfully");
    expect(onRetry).toHaveBeenCalledWith(failedMessage);
    expect(screen.queryByRole("button", { name: "Retry" })).not.toBeInTheDocument();
  });

  it("does not send a second time while the first retry is still in progress", async () => {
    let release;
    const onRetry = vi.fn(() => new Promise((resolve) => {
      release = resolve;
    }));
    const failedMessage = {
      ...base,
      direction: "outbound",
      content: "See you Tuesday",
      status: "failed",
    };

    render(<MessageBubble message={failedMessage} onRetry={onRetry} conversation={{ last_inbound_at: new Date().toISOString() }} />);
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    const sendAgain = screen.getByRole("button", { name: "Send again" });
    fireEvent.click(sendAgain);
    fireEvent.click(sendAgain);
    const sending = screen.getByRole("button", { name: "Sending…" });
    expect(sending).toBeDisabled();
    fireEvent.click(sending);

    expect(onRetry).toHaveBeenCalledTimes(1);

    await act(async () => {
      release({ ok: false });
    });
  });

  it("can cancel retry confirmation without sending", () => {
    const failedMessage = {
      ...base,
      direction: "outbound",
      content: "See you Tuesday",
      status: "failed",
    };
    const onRetry = vi.fn();

    render(<MessageBubble message={failedMessage} onRetry={onRetry} conversation={{ last_inbound_at: new Date().toISOString() }} />);
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));

    expect(onRetry).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Retry" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Send again" })).not.toBeInTheDocument();
  });

  it("keeps the original failure and Retry available when the new send is rejected", async () => {
    const failedMessage = {
      ...base,
      direction: "outbound",
      content: "See you Tuesday",
      status: "failed",
      error_message: "Meta callback timed out",
    };
    const onRetry = vi.fn().mockResolvedValue({
      ok: false,
      reason: "The WhatsApp reply window is closed",
    });

    render(<MessageBubble message={failedMessage} onRetry={onRetry} conversation={{ last_inbound_at: new Date().toISOString() }} />);
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    fireEvent.click(screen.getByRole("button", { name: "Send again" }));

    await waitFor(() => expect(onRetry).toHaveBeenCalledWith(failedMessage));
    // onRetry having been called only proves the click fired the handler —
    // the component still has to await the rejected promise and re-render
    // back out of its "Sending…" state. Asserting on that render
    // synchronously here is a race (it was flaky in CI); wait for the
    // settled UI instead of the settled mock.
    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent("WhatsApp didn't deliver this message.");
      expect(screen.getByRole("button", { name: "Retry" })).toBeInTheDocument();
    });
  });

  it("labels an in-app message as App", () => {
    const { container } = render(
      <MessageBubble
        message={{ ...base, channel: "app", direction: "inbound", content: "Hello from the app" }}
      />,
    );
    expect(container.textContent).toContain("App");
    expect(container.textContent).toContain("Hello from the app");
  });

  it("points to the owning conversation instead of offering Retry on another conversation's failed message", () => {
    render(
      <MessageBubble
        message={{ ...base, direction: "outbound", status: "failed", content: "See you at 9", retry_elsewhere: true }}
      />,
    );
    expect(screen.getByText(/WhatsApp didn.t deliver this message/)).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Retry" })).toBeNull();
    expect(screen.getByText(/Open that one in the list to send it again/)).toBeTruthy();
  });
});

it.each([false, true])("offers template recovery only for reachable WhatsApp (stopped: %s)", (stopped) => {
  const openTemplates = vi.fn();
  render(<MessageBubble
    message={{ direction: "outbound", status: "failed", error_message: '[{"code":131047}]' }}
    conversation={{ last_inbound_at: new Date().toISOString(), whatsapp_opted_out_at: stopped ? "2026-12-01" : null }}
    onRetry={vi.fn()}
    onOpenTemplates={openTemplates}
  />);
  expect(screen.queryByRole("button", { name: "Retry" })).toBeNull();
  const template = screen.queryByRole("button", { name: "Choose a template" });
  if (stopped) expect(template).toBeNull();
  else {
    fireEvent.click(template);
    expect(openTemplates).toHaveBeenCalledOnce();
  }
});
