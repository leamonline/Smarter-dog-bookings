// Small cross-screen signals for the staff waitlist, kept outside React so a
// screen can ask another one to do something without threading props through
// the shell.
//
// 1. "Open the waitlist when the diary next mounts" — the Today screen's
//    waitlist strip moves to the diary and wants its modal open on arrival.
// 2. "A space was just freed" — a staff cancellation announces the date and
//    slot, and the shell's prompt shows who is waiting for it.

let openWaitlistOnDiaryMount = false;

export function requestDiaryWaitlist() {
  openWaitlistOnDiaryMount = true;
}

/** True once per request: the diary calls this on mount. */
export function consumeDiaryWaitlistRequest(): boolean {
  const requested = openWaitlistOnDiaryMount;
  openWaitlistOnDiaryMount = false;
  return requested;
}

export interface FreedSpace {
  dateStr: string;
  slot: string | null;
  dogName?: string | null;
}

type Listener = (space: FreedSpace) => void;
const listeners = new Set<Listener>();

export function announceFreedSpace(space: FreedSpace) {
  for (const listener of listeners) listener(space);
}

export function onFreedSpace(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
