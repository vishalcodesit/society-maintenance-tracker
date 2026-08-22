import { Link } from "react-router-dom";
import { StatusBadge, PriorityBadge, CategoryBadge, OverdueBadge } from "./Badges";
import { formatDate } from "../constants";
import { fileUrl } from "../api/client";

const PRIORITY_ACCENT = {
  LOW: "bg-slate-700",
  MEDIUM: "bg-orange-500",
  HIGH: "bg-red-500",
};

export default function ComplaintCard({ complaint, to, residentInfo = false }) {
  return (
    <Link
      to={to}
      className="group relative flex overflow-hidden bg-slate-900 rounded-2xl border border-slate-800 shadow-soft hover:border-brand-500/50 hover:-translate-y-0.5 transition-all duration-150"
    >
      <span className={`w-1.5 shrink-0 ${PRIORITY_ACCENT[complaint.priority] || "bg-slate-700"}`} />
      <div className="flex items-start justify-between gap-3 p-4 flex-1 min-w-0">
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-1.5 mb-2">
            <CategoryBadge category={complaint.category} />
            <StatusBadge status={complaint.status} />
            <PriorityBadge priority={complaint.priority} />
            {complaint.isOverdue && <OverdueBadge />}
          </div>
          <p className="text-sm text-slate-300 line-clamp-2 group-hover:text-slate-100 transition-colors">{complaint.description}</p>
          {residentInfo && complaint.resident && (
            <p className="text-xs text-slate-500 mt-1.5">
              {complaint.resident.name}{complaint.resident.flatNumber ? ` · Flat ${complaint.resident.flatNumber}` : ""}
            </p>
          )}
          <p className="text-xs text-slate-500 mt-2">Raised {formatDate(complaint.createdAt)}</p>
        </div>
        {complaint.photoUrl && (
          <img
            src={fileUrl(complaint.photoUrl)}
            alt=""
            className="w-16 h-16 rounded-xl object-cover border border-slate-800 shrink-0"
          />
        )}
      </div>
    </Link>
  );
}
