import { useEffect, useState } from "react";
import client from "../api/client";
import { Card, Spinner, ErrorText, Input, Button, PageHeader } from "../components/UI";
import { CATEGORY_ICON, IconClipboard, IconAlert, IconClock, IconSettings } from "../components/Icons";

const STATUS_COLORS = { OPEN: "bg-amber-500", IN_PROGRESS: "bg-blue-500", RESOLVED: "bg-emerald-500" };
const CATEGORY_COLOR = "bg-brand-500";

function StatTile({ label, value, icon: Icon, tone }) {
  const tones = {
    brand: "bg-brand-500/15 text-brand-400",
    red: "bg-red-500/15 text-red-400",
    slate: "bg-slate-800 text-slate-400",
  };
  return (
    <Card className="p-5 flex items-center gap-4">
      <span className={`h-11 w-11 rounded-xl flex items-center justify-center shrink-0 ${tones[tone]}`}>
        <Icon width={20} height={20} />
      </span>
      <div>
        <p className="text-sm text-slate-400">{label}</p>
        <p className="text-2xl font-display font-extrabold text-slate-50 mt-0.5">{value}</p>
      </div>
    </Card>
  );
}

function BarRow({ label, count, total, colorClass, icon }) {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
  return (
    <div>
      <div className="flex justify-between text-sm mb-1.5">
        <span className="text-slate-300 font-medium flex items-center gap-1.5">
          {icon && <span>{icon}</span>} {label.replace("_", " ")}
        </span>
        <span className="text-slate-500 tabular-nums">{count}</span>
      </div>
      <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
        <div className={`h-full ${colorClass} rounded-full transition-all duration-500`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [threshold, setThreshold] = useState("");
  const [savingThreshold, setSavingThreshold] = useState(false);

  const load = () => {
    client
      .get("/dashboard")
      .then((res) => {
        setData(res.data);
        setThreshold(String(res.data.overdueThresholdDays));
      })
      .catch((err) => setError(err.response?.data?.message || "Failed to load dashboard"));
  };

  useEffect(load, []);

  const handleThresholdSave = async (e) => {
    e.preventDefault();
    setSavingThreshold(true);
    try {
      await client.patch("/settings", { overdueThresholdDays: Number(threshold) });
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update threshold");
    } finally {
      setSavingThreshold(false);
    }
  };

  if (error && !data) return <div className="max-w-4xl mx-auto px-4 py-8"><ErrorText>{error}</ErrorText></div>;
  if (!data) return <Spinner />;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <PageHeader eyebrow="Admin" title="Dashboard" subtitle="A snapshot of every complaint across the society." />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <StatTile label="Total Complaints" value={data.totalComplaints} icon={IconClipboard} tone="brand" />
        <StatTile label="Overdue" value={data.overdueCount} icon={IconAlert} tone="red" />
        <StatTile label="Overdue Threshold" value={`${data.overdueThresholdDays} days`} icon={IconClock} tone="slate" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <Card className="p-6">
          <h2 className="font-display font-bold text-slate-100 mb-5">By Status</h2>
          <div className="space-y-4">
            {data.byStatus.map((s) => (
              <BarRow key={s.status} label={s.status} count={s.count} total={data.totalComplaints} colorClass={STATUS_COLORS[s.status]} />
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="font-display font-bold text-slate-100 mb-5">By Category</h2>
          <div className="space-y-4">
            {data.byCategory.map((c) => (
              <BarRow key={c.category} label={c.category} count={c.count} total={data.totalComplaints} colorClass={CATEGORY_COLOR} icon={CATEGORY_ICON[c.category]} />
            ))}
          </div>
        </Card>
      </div>

      <Card className="p-6">
        <h2 className="font-display font-bold text-slate-100 mb-2 flex items-center gap-2">
          <IconSettings width={18} height={18} className="text-slate-500" /> Overdue Threshold Setting
        </h2>
        <p className="text-sm text-slate-400 mb-4">
          Complaints that remain open longer than this many days are flagged overdue and surfaced at the top of the complaints list.
        </p>
        <form onSubmit={handleThresholdSave} className="flex items-end gap-3">
          <Input
            label="Days"
            type="number"
            min={1}
            className="max-w-[120px]"
            value={threshold}
            onChange={(e) => setThreshold(e.target.value)}
          />
          <Button type="submit" disabled={savingThreshold}>
            {savingThreshold ? "Saving..." : "Save"}
          </Button>
        </form>
        <div className="mt-3"><ErrorText>{error}</ErrorText></div>
      </Card>
    </div>
  );
}
