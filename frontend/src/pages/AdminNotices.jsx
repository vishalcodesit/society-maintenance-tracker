import { useEffect, useState } from "react";
import client from "../api/client";
import { Card, Button, Input, Textarea, Spinner, EmptyState, ErrorText, PageHeader } from "../components/UI";
import { formatDate } from "../constants";
import { IconPin, IconTrash } from "../components/Icons";

export default function AdminNotices() {
  const [notices, setNotices] = useState(null);
  const [error, setError] = useState("");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [isImportant, setIsImportant] = useState(false);
  const [posting, setPosting] = useState(false);

  const load = () => {
    client
      .get("/notices")
      .then((res) => setNotices(res.data.notices))
      .catch((err) => setError(err.response?.data?.message || "Failed to load notices"));
  };

  useEffect(load, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setPosting(true);
    setError("");
    try {
      await client.post("/notices", { title, content, isImportant });
      setTitle("");
      setContent("");
      setIsImportant(false);
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to post notice");
    } finally {
      setPosting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this notice?")) return;
    try {
      await client.delete(`/notices/${id}`);
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete notice");
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
      <PageHeader eyebrow="Admin" title="Manage Notices" subtitle="Post updates to the society notice board." />

      <Card className="p-6 sm:p-7 mb-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Title" required value={title} onChange={(e) => setTitle(e.target.value)} />
          <Textarea label="Content" required rows={3} value={content} onChange={(e) => setContent(e.target.value)} />
          <label className="flex items-center gap-2 text-sm text-slate-300 cursor-pointer">
            <input type="checkbox" checked={isImportant} onChange={(e) => setIsImportant(e.target.checked)} className="rounded border-slate-700 bg-slate-800 text-brand-600 focus:ring-brand-400" />
            Mark as important (pins to top &amp; emails all residents)
          </label>
          <ErrorText>{error}</ErrorText>
          <Button type="submit" disabled={posting}>
            {posting ? "Posting..." : "Post Notice"}
          </Button>
        </form>
      </Card>

      {!notices && <Spinner />}
      {notices && notices.length === 0 && <EmptyState icon="📌" title="No notices yet" />}

      <div className="space-y-3">
        {notices?.map((n) => (
          <Card
            key={n.id}
            className={`p-5 ${n.isImportant ? "border-amber-500/30 ring-1 ring-amber-500/20 bg-gradient-to-br from-amber-500/10 to-slate-900" : ""}`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-display font-bold text-slate-100">{n.title}</h2>
                  {n.isImportant && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-400 bg-amber-500/15 px-2.5 py-1 rounded-full">
                      <IconPin width={12} height={12} /> Pinned
                    </span>
                  )}
                </div>
                <p className="text-sm text-slate-300 mt-2 whitespace-pre-wrap leading-relaxed">{n.content}</p>
                <p className="text-xs text-slate-500 mt-3">{formatDate(n.createdAt)}</p>
              </div>
              <button onClick={() => handleDelete(n.id)} className="p-1.5 rounded-lg text-slate-600 hover:text-red-400 hover:bg-red-500/10 transition shrink-0">
                <IconTrash width={16} height={16} />
              </button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
