import { useEffect, useState } from "react";
import client from "../api/client";
import ComplaintCard from "../components/ComplaintCard";
import { Select, Input, Spinner, EmptyState, ErrorText, Button, Card, PageHeader } from "../components/UI";
import { CATEGORIES, STATUSES } from "../constants";
import { CATEGORY_ICON } from "../components/Icons";

export default function AdminComplaints() {
  const [complaints, setComplaints] = useState(null);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState({ category: "", status: "", from: "", to: "" });

  const load = () => {
    const params = {};
    if (filters.category) params.category = filters.category;
    if (filters.status) params.status = filters.status;
    if (filters.from) params.from = filters.from;
    if (filters.to) params.to = filters.to;

    client
      .get("/complaints", { params })
      .then((res) => setComplaints(res.data.complaints))
      .catch((err) => setError(err.response?.data?.message || "Failed to load complaints"));
  };

  useEffect(load, [filters]);

  const hasFilters = filters.category || filters.status || filters.from || filters.to;
  const overdueCount = complaints?.filter((c) => c.isOverdue).length ?? 0;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <PageHeader
        eyebrow="Admin"
        title="All Complaints"
        subtitle={complaints ? `${complaints.length} complaint${complaints.length === 1 ? "" : "s"}${overdueCount ? ` · ${overdueCount} overdue` : ""}` : "Filter, triage, and update every complaint."}
      />

      <Card className="p-4 sm:p-5 mb-6">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <Select label="Category" value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })}>
            <option value="">All</option>
            {CATEGORIES.map((c) => <option key={c} value={c}>{CATEGORY_ICON[c]} {c.replace("_", " ")}</option>)}
          </Select>
          <Select label="Status" value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
            <option value="">All</option>
            {STATUSES.map((s) => <option key={s} value={s}>{s.replace("_", " ")}</option>)}
          </Select>
          <Input label="From" type="date" value={filters.from} onChange={(e) => setFilters({ ...filters, from: e.target.value })} />
          <Input label="To" type="date" value={filters.to} onChange={(e) => setFilters({ ...filters, to: e.target.value })} />
        </div>
        {hasFilters && (
          <Button variant="ghost" className="mt-3 !px-2 !py-1.5" onClick={() => setFilters({ category: "", status: "", from: "", to: "" })}>
            Clear filters
          </Button>
        )}
      </Card>

      <ErrorText>{error}</ErrorText>
      {!complaints && !error && <Spinner />}
      {complaints && complaints.length === 0 && (
        <EmptyState title="No complaints match these filters" />
      )}

      <div className="space-y-3">
        {complaints?.map((c) => (
          <ComplaintCard key={c.id} complaint={c} to={`/admin/complaints/${c.id}`} residentInfo />
        ))}
      </div>
    </div>
  );
}
