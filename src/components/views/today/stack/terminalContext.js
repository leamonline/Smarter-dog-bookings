// The counter Square Terminal, for the check-out chain on each card.
//
// TodayView provides the value from useSquareTerminal(); null (the default,
// and what tests and other pages get) leaves "Card" as a hand-recorded
// payment, exactly as before the Terminal existed.
import { createContext, useContext } from "react";

export const SquareTerminalContext = createContext(null);

export function useSquareTerminalContext() {
  return useContext(SquareTerminalContext);
}
