import { CATEGORY_ICON } from "./Icons";

const STATUS_STYLES = {
  OPEN: "bg-amber-500/10 text-amber-400 ring-amber-500/20",
  IN_PROGRESS: "bg-blue-500/10 text-blue-400 ring-blue-500/20",
  RESOLVED: "bg-emerald-500/10 text-emerald-400 ring-emerald-500/20",
};
const STATUS_DOT = {
  OPEN: "bg-amber-400",
  IN_PROGRESS: "bg-blue-400",
  RESOLVED: "bg-emerald-400",
};

const PRIORITY_STYLES = {
  LOW: "bg-slate-500/10 text-slate-300 ring-slate-500/20",
  MEDIUM: "bg-orange-500/10 text-orange-400 ring-orange-500/20",
  HIGH: "bg-red-500/10 text-red-400 ring-red-500/20",
};

function Pill({ className, children }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${className}`}>
      {children}
    </span>
  );
}

export function StatusBadge({ status }) {
  return (
    <Pill className={STATUS_STYLES[status] || "bg-slate-500/10 text-slate-300 ring-slate-500/20"}>
      <span className={`h-1.5 w-1.5 rounded-full ${STATUS_DOT[status] || "bg-slate-400"}`} />
      {status.replace("_", " ")}
    </Pill>
  );
}

export function PriorityBadge({ priority }) {
  return <Pill className={PRIORITY_STYLES[priority] || ""}>{priority}</Pill>;
}

export function CategoryBadge({ category }) {
  return (
    <Pill className="bg-brand-500/10 text-brand-300 ring-brand-500/20">
      <span>{CATEGORY_ICON[category] || "📋"}</span>
      {category.replace("_", " ")}
    </Pill>
  );
}

export function OverdueBadge() {
  return (
    <Pill className="bg-red-500 text-white ring-red-400/30 font-bold">
      🔥 OVERDUE
    </Pill>
  );
}
