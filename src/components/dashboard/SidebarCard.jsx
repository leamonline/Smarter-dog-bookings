import { useContext, useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";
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
    <div className="overflow-hidden rounded-card border border-slate-200 bg-white">
      <button type="button" aria-expanded={expanded} onClick={toggle}
        className="flex w-full min-h-11 cursor-pointer items-center gap-2 px-3 py-2 text-left text-xs font-bold uppercase tracking-wide text-brand-ink hover:bg-slate-50 focus-visible:outline-offset-[-3px]">
        <Icon size={16} className="shrink-0 text-brand-teal-text" aria-hidden="true" />
        <span className="flex-1">{title}</span>
        {count != null && (
          <span className={`rounded-full px-2 py-0.5 ${urgent ? "bg-red-50 text-red-700" : "bg-teal-50 text-brand-teal-text"}`}>{count}</span>
        )}
        <ChevronDown size={14} className={expanded ? "rotate-180" : ""} aria-hidden="true" />
      </button>
      <div hidden={!expanded} className="max-h-[min(22rem,50vh)] overflow-y-auto">{children}</div>
    </div>
  );
}
