import { useEffect, useState } from "react";
import client from "../api/client";
import { Card, Spinner, EmptyState, ErrorText, PageHeader } from "../components/UI";
import { formatDate } from "../constants";
import { IconPin } from "../components/Icons";

export default function NoticeBoard() {
  const [notices, setNotices] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    client
      .get("/notices")
      .then((res) => setNotices(res.data.notices))
      .catch((err) => setError(err.response?.data?.message || "Failed to load notices"));
  }, []);

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
      <PageHeader eyebrow="Resident" title="Notice Board" subtitle="Important updates from the society admin." />

      <ErrorText>{error}</ErrorText>
      {!notices && !error && <Spinner />}
      {notices && notices.length === 0 && <EmptyState icon="📌" title="No notices yet" />}

      <div className="space-y-3">
        {notices?.map((n) => (
          <Card
            key={n.id}
            className={`p-5 ${n.isImportant ? "border-amber-500/30 ring-1 ring-amber-500/20 bg-gradient-to-br from-amber-500/10 to-slate-900" : ""}`}
          >
            <div className="flex items-start justify-between gap-3">
              <h2 className="font-display font-bold text-slate-100">{n.title}</h2>
              {n.isImportant && (
                <span className="shrink-0 inline-flex items-center gap-1 text-xs font-bold text-amber-400 bg-amber-500/15 px-2.5 py-1 rounded-full">
                  <IconPin width={12} height={12} /> Pinned
                </span>
              )}
            </div>
            <p className="text-sm text-slate-300 mt-2 whitespace-pre-wrap leading-relaxed">{n.content}</p>
            <p className="text-xs text-slate-500 mt-3">
              Posted by {n.postedBy.name} · {formatDate(n.createdAt)}
            </p>
          </Card>
        ))}
      </div>
    </div>
  );
}
