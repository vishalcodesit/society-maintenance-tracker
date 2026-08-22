import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import client from "../api/client";
import ComplaintCard from "../components/ComplaintCard";
import { Button, Spinner, EmptyState, ErrorText, PageHeader } from "../components/UI";
import { IconPlus } from "../components/Icons";

export default function ResidentDashboard() {
  const [complaints, setComplaints] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    client
      .get("/complaints/mine")
      .then((res) => setComplaints(res.data.complaints))
      .catch((err) => setError(err.response?.data?.message || "Failed to load complaints"));
  }, []);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <PageHeader
        eyebrow="Resident"
        title="My Complaints"
        subtitle="Track every issue you've raised, from submission to resolution."
        action={
          <Link to="/complaints/new">
            <Button><IconPlus width={16} height={16} /> Raise Complaint</Button>
          </Link>
        }
      />

      <ErrorText>{error}</ErrorText>

      {!complaints && !error && <Spinner />}

      {complaints && complaints.length === 0 && (
        <EmptyState
          icon="✅"
          title="No complaints yet"
          subtitle="Raise a complaint and track its progress here."
        />
      )}

      <div className="space-y-3">
        {complaints?.map((c) => (
          <ComplaintCard key={c.id} complaint={c} to={`/complaints/${c.id}`} />
        ))}
      </div>
    </div>
  );
}
