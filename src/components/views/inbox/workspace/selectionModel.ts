/**
 * Wording for the inbox's select-several mode (long-press a chat, or "Select
 * chats"). Pure, so the header, footer and thread summary always agree.
 */
export type SelectionView = "all" | "done";

/** "2 selected" */
export function selectedHeading(count: number): string {
  return `${count} selected`;
}

/** "Mark 2 as done" in Inbox; "Reopen 2" in Done. */
export function selectionActionLabel(count: number, view: SelectionView): string {
  return view === "done" ? `Reopen ${count}` : `Mark ${count} as done`;
}

/** "1 chat selected", "2 chats selected". */
export function selectedChatsLabel(count: number): string {
  return `${count} ${count === 1 ? "chat" : "chats"} selected`;
}

/** "Gemma Hirst and Ian Bradley"; past three names, "A, B, C and 2 others". */
export function selectedNames(names: readonly string[], shown = 3): string {
  const list = names.filter(Boolean);
  if (list.length <= 1) return list[0] ?? "";
  if (list.length <= shown) return `${list.slice(0, -1).join(", ")} and ${list[list.length - 1]}`;
  const rest = list.length - shown;
  return `${list.slice(0, shown).join(", ")} and ${rest} ${rest === 1 ? "other" : "others"}`;
}

/** What the action will do, then how to back out. */
export function selectionExplainer(count: number, view: SelectionView): string {
  if (count === 0) return "Tap chats to add or remove them. Press Cancel to go back to the list.";
  const action = view === "done"
    ? "Reopening them moves them back to Inbox."
    : "Marking them as done moves them to Done.";
  return `${action} Press Cancel to go back to the list.`;
}
