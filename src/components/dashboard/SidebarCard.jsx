import { useContext, useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";
import { Button } from "../ui/Button.jsx";
import { SidebarExpansion } from "./CompactWorkflow";

export function SidebarGroup({ children }) {
  const [open, setOpen] = useState(["Calendar", "Revenue"]);
  return <SidebarExpansion.Provider value={{ open, setOpen }}>{children}</SidebarExpansion.Provider>;
}

export function SidebarCard({ title, icon: Icon, count, urgent, children }) {
  const group = useContext(SidebarExpansion);
  const [local, setLocal] = useState(false);
  const expanded = group ? group.open.includes(title) : local;
  const setOpen = group?.setOpen;

  // A resolved workflow can disappear while its card is open.
  useEffect(() => () => {
    if (title === "Calendar" || title === "Revenue") return;
    setOpen?.(items => items.includes(title) ? items.filter(item => item !== title) : items);
  }, [setOpen, title]);

  function toggle() {
    if (!setOpen) return setLocal(value => !value);
    setOpen(items => items.includes(title)
      ? items.filter(item => item !== title)
      : [...items.slice(-1), title]);
  }

  return (
    <div className={`overflow-hidden rounded-card border bg-white shadow-sm ${expanded ? "border-teal-200" : "border-slate-200"}`}>
      <Button variant="quiet" fullWidth aria-expanded={expanded} onClick={toggle}
        className="min-h-[42px] rounded-none! aria-expanded:bg-teal-50 px-3! text-left text-body! font-bold! uppercase text-slate-800! hover:bg-slate-50! motion-safe:hover:translate-y-0! active:scale-100! focus-visible:outline-offset-[-3px]">
        <Icon size={16} className="shrink-0 text-teal-600" aria-hidden="true" />
        <span className="flex-1">{title}</span>
        {count != null && (
          <span className={`rounded-full px-2 py-0.5 ${urgent ? "bg-red-50 text-red-700" : "bg-slate-100 text-slate-600"}`}>{count}</span>
        )}
        <ChevronDown size={14} className={expanded ? "rotate-180" : ""} aria-hidden="true" />
      </Button>
      <div hidden={!expanded} className={`max-h-[min(24rem,55vh)] overflow-y-auto ${title === "Calendar" ? "min-h-[min(382px,55vh)]" : "min-h-[min(10rem,45vh)] pt-3"}`}>{children}</div>
    </div>
  );
}
