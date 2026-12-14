import { createContext } from "react";

export const CompactWorkflow = createContext(false);

export const SidebarExpansion = createContext<{
  open: string[];
  setOpen: React.Dispatch<React.SetStateAction<string[]>>;
} | null>(null);
