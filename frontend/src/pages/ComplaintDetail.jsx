import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import client, { fileUrl } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { StatusBadge, PriorityBadge, CategoryBadge, OverdueBadge } from "../components/Badges";
import { Card, Button, Select, Textarea, Spinner, ErrorText } from "../components/UI";
import { PRIORITIES, STATUSES, formatDate } from "../constants";
import { IconArrowLeft, IconCheck } from "../components/Icons";

const STATUS_DOT = { OPEN: "bg-amber-500", IN_PROGRESS: "bg-blue-500", RESOLVED: "bg-emerald-500" };

export default function ComplaintDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [complaint, setComplaint] = useState(null);
  const [error, setError] = useState("");
  const [priority, setPriority] = useState("");
  const [status, setStatus] = useState("");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  const load = () => {
    client
      .get(`/complaints/${id}`)
      .then((res) => {
        setComplaint(res.data.complaint);
        setPriority(res.data.complaint.priority);
        setStatus(res.data.complaint.status);
      })
      .catch((err) => setError(err.response?.data?.message || "Failed to load complaint"));
  };

  useEffect(load, [id]);

  const handlePriorityChange = async (newPriority) => {
    setPriority(newPriority);
    setSaving(true);
    try {
      await client.patch(`/complaints/${id}/priority`, { priority: newPriority });
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update priority");
    } finally {
      setSaving(false);
    }
  };

  const handleStatusSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await client.patch(`/complaints/${id}/status`, { status, note: note || undefined });
      setNote("");
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update status");
    } finally {
      setSaving(false);
    }
  };

  if (error && !complaint) return <div className="max-w-2xl mx-auto px-4 py-8"><ErrorText>{error}</ErrorText></div>;
  if (!complaint) return <Spinner />;

  const isAdmin = user.role === "ADMIN";
  const backTo = isAdmin ? "/admin/complaints" : "/complaints";

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
      <Link to={backTo} className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-600 hover:text-brand-700 mb-4">
        <IconArrowLeft width={15} height={15} /> Back
      </Link>

      <Card className="p-6 sm:p-7 animate-fade-in-up">
        <div className="flex flex-wrap items-center gap-2 mb-4">
          <CategoryBadge category={complaint.category} />
          <StatusBadge status={complaint.status} />
          <PriorityBadge priority={complaint.priority} />
          {complaint.isOverdue && <OverdueBadge />}
        </div>

        <p className="text-slate-200 whitespace-pre-wrap leading-relaxed">{complaint.description}</p>

        {complaint.photoUrl && (
          <img
            src={fileUrl(complaint.photoUrl)}
            alt="Complaint"
            className="mt-4 max-h-80 rounded-xl border border-slate-800 object-cover shadow-soft"
          />
        )}

        <div className="mt-5 pt-4 border-t border-slate-800 text-xs text-slate-500 space-y-0.5">
          <p>Raised by <span className="text-slate-300 font-medium">{complaint.resident.name}</span> {complaint.resident.flatNumber ? `(Flat ${complaint.resident.flatNumber})` : ""}</p>
          <p>{formatDate(complaint.createdAt)}</p>
        </div>
      </Card>

      {isAdmin && (
        <Card className="p-6 sm:p-7 mt-5 animate-fade-in-up">
          <h2 className="font-display font-bold text-slate-100 mb-4">Admin Actions</h2>

          <div className="mb-5">
            <Select label="Priority" value={priority} disabled={saving} onChange={(e) => handlePriorityChange(e.target.value)}>
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </Select>
          </div>

          {complaint.status === "RESOLVED" ? (
            <p className="text-sm text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-xl px-3.5 py-2.5 flex items-center gap-2">
              <IconCheck width={16} height={16} /> This complaint is resolved and closed. No further status changes are allowed.
            </p>
          ) : (
            <form onSubmit={handleStatusSubmit} className="space-y-3">
              <Select label="Update Status" value={status} onChange={(e) => setStatus(e.target.value)}>
                {STATUSES.map((s) => (
                  <option key={s} value={s}>{s.replace("_", " ")}</option>
                ))}
              </Select>
              <Textarea
                label="Note (optional)"
                rows={2}
                placeholder="Add a note about this update..."
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
              <Button type="submit" disabled={saving}>
                {saving ? "Saving..." : "Update Status"}
              </Button>
            </form>
          )}

          <div className="mt-3"><ErrorText>{error}</ErrorText></div>
        </Card>
      )}

      <Card className="p-6 sm:p-7 mt-5 animate-fade-in-up">
        <h2 className="font-display font-bold text-slate-100 mb-5">Status History</h2>
        <ol>
          {complaint.history.map((h, idx) => {
            const isLast = idx === complaint.history.length - 1;
            return (
              <li key={h.id} className="relative pl-7 pb-6 last:pb-0">
                {!isLast && <span className="absolute left-[9px] top-4 bottom-0 w-px bg-slate-800" />}
                <span className={`absolute left-0 top-0.5 h-[18px] w-[18px] rounded-full ring-4 ring-slate-900 ${isLast ? STATUS_DOT[h.toStatus] : "bg-slate-600"}`} />
                <div className="flex items-center gap-2 flex-wrap">
                  <StatusBadge status={h.toStatus} />
                  <span className="text-xs text-slate-500">{formatDate(h.createdAt)}</span>
                </div>
                <p className="text-xs text-slate-500 mt-1">by {h.actor.name} <span className="text-slate-600">·</span> {h.actor.role}</p>
                {h.note && <p className="text-sm text-slate-300 mt-1.5 bg-slate-800/60 rounded-lg px-3 py-2 border border-slate-800">{h.note}</p>}
              </li>
            );
          })}
        </ol>
      </Card>
    </div>
  );
}
