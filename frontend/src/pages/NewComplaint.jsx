import { useState } from "react";
import { useNavigate } from "react-router-dom";
import client from "../api/client";
import { Card, Button, Select, Textarea, ErrorText, PageHeader } from "../components/UI";
import { CATEGORIES } from "../constants";
import { CATEGORY_ICON, IconImage } from "../components/Icons";

export default function NewComplaint() {
  const navigate = useNavigate();
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [description, setDescription] = useState("");
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    setPhoto(file || null);
    setPreview(file ? URL.createObjectURL(file) : null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("category", category);
      formData.append("description", description);
      if (photo) formData.append("photo", photo);

      const { data } = await client.post("/complaints", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      navigate(`/complaints/${data.complaint.id}`);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to raise complaint");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto px-4 sm:px-6 py-10">
      <PageHeader eyebrow="Resident" title="Raise a Complaint" subtitle="Tell us what's wrong — a photo helps us resolve it faster." />

      <Card className="p-6 sm:p-7">
        <form onSubmit={handleSubmit} className="space-y-5">
          <Select label="Category" value={category} onChange={(e) => setCategory(e.target.value)}>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {CATEGORY_ICON[c]} {c.replace("_", " ")}
              </option>
            ))}
          </Select>

          <Textarea
            label="Description"
            required
            rows={4}
            minLength={5}
            placeholder="Describe the issue in detail..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          <div>
            <span className="block text-sm font-medium text-slate-300 mb-1.5 flex items-center gap-1.5">
              <IconImage width={15} height={15} /> Photo (optional)
            </span>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              onChange={handlePhotoChange}
              className="block w-full text-sm text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-brand-500/15 file:text-brand-300 hover:file:bg-brand-500/25 file:transition"
            />
            {preview && (
              <img src={preview} alt="Preview" className="mt-3 h-32 w-32 object-cover rounded-xl border border-slate-800 shadow-soft" />
            )}
          </div>

          <ErrorText>{error}</ErrorText>

          <div className="flex gap-3 pt-1">
            <Button type="submit" disabled={loading}>
              {loading ? "Submitting..." : "Submit Complaint"}
            </Button>
            <Button type="button" variant="secondary" onClick={() => navigate(-1)}>
              Cancel
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
