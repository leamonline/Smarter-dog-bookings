import { describe, expect, it } from "vitest";
import {
  selectedChatsLabel,
  selectedHeading,
  selectedNames,
  selectionActionLabel,
  selectionExplainer,
} from "./selectionModel";

describe("selectionModel", () => {
  it("heads the list with the count", () => {
    expect(selectedHeading(2)).toBe("2 selected");
  });

  it("names the footer action for the view", () => {
    expect(selectionActionLabel(2, "all")).toBe("Mark 2 as done");
    expect(selectionActionLabel(3, "done")).toBe("Reopen 3");
  });

  it("counts chats in the thread summary", () => {
    expect(selectedChatsLabel(1)).toBe("1 chat selected");
    expect(selectedChatsLabel(2)).toBe("2 chats selected");
  });

  it("lists names, shortening a long list", () => {
    expect(selectedNames(["Gemma Hirst"])).toBe("Gemma Hirst");
    expect(selectedNames(["Gemma Hirst", "Ian Bradley"])).toBe("Gemma Hirst and Ian Bradley");
    expect(selectedNames(["A", "B", "C"])).toBe("A, B and C");
    expect(selectedNames(["A", "B", "C", "D"])).toBe("A, B, C and 1 other");
    expect(selectedNames(["A", "B", "C", "D", "E"])).toBe("A, B, C and 2 others");
    expect(selectedNames([])).toBe("");
  });

  it("explains what the action does and how to back out", () => {
    expect(selectionExplainer(2, "all")).toBe(
      "Marking them as done moves them to Done. Press Cancel to go back to the list.",
    );
    expect(selectionExplainer(2, "done")).toBe(
      "Reopening them moves them back to Inbox. Press Cancel to go back to the list.",
    );
    expect(selectionExplainer(0, "all")).toMatch(/^Tap chats/);
  });
});
