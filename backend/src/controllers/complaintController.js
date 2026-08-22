const prisma = require("../lib/prisma");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");
const { withOverdueFlag } = require("../utils/overdue");
const { getOrCreateSettings } = require("./settingsController");
const { sendEmail, statusChangeEmail } = require("../services/emailService");

const CATEGORIES = ["PLUMBING", "ELECTRICAL", "CLEANING", "SECURITY", "ELEVATOR", "PARKING", "STRUCTURAL", "OTHER"];
const PRIORITIES = ["LOW", "MEDIUM", "HIGH"];
const STATUSES = ["OPEN", "IN_PROGRESS", "RESOLVED"];

const historyInclude = {
  history: {
    orderBy: { createdAt: "asc" },
    include: { actor: { select: { id: true, name: true, role: true } } },
  },
  resident: { select: { id: true, name: true, email: true, flatNumber: true } },
};

// POST /api/complaints  (resident)
const createComplaint = asyncHandler(async (req, res) => {
  const { category, description } = req.body;

  if (!category || !CATEGORIES.includes(category)) {
    throw new ApiError(400, `category is required and must be one of: ${CATEGORIES.join(", ")}`);
  }
  if (!description || description.trim().length < 5) {
    throw new ApiError(400, "description is required (min 5 characters)");
  }

  const photoUrl = req.file ? `/uploads/${req.file.filename}` : null;

  const complaint = await prisma.complaint.create({
    data: {
      residentId: req.user.id,
      category,
      description: description.trim(),
      photoUrl,
      status: "OPEN",
      history: {
        create: {
          fromStatus: null,
          toStatus: "OPEN",
          note: "Complaint raised",
          actorId: req.user.id,
        },
      },
    },
    include: historyInclude,
  });

  res.status(201).json({ complaint: withOverdueFlag(complaint, (await getOrCreateSettings()).overdueThresholdDays) });
});

// GET /api/complaints/mine  (resident) - all of the caller's complaints with full history
const getMyComplaints = asyncHandler(async (req, res) => {
  const settings = await getOrCreateSettings();
  const complaints = await prisma.complaint.findMany({
    where: { residentId: req.user.id },
    include: historyInclude,
    orderBy: { createdAt: "desc" },
  });

  res.json({ complaints: complaints.map((c) => withOverdueFlag(c, settings.overdueThresholdDays)) });
});

// GET /api/complaints/:id  (resident: own only, admin: any)
const getComplaintById = asyncHandler(async (req, res) => {
  const complaint = await prisma.complaint.findUnique({
    where: { id: req.params.id },
    include: historyInclude,
  });
  if (!complaint) throw new ApiError(404, "Complaint not found");
  if (req.user.role !== "ADMIN" && complaint.residentId !== req.user.id) {
    throw new ApiError(403, "You cannot view this complaint");
  }

  const settings = await getOrCreateSettings();
  res.json({ complaint: withOverdueFlag(complaint, settings.overdueThresholdDays) });
});

// GET /api/complaints  (admin) - filter by category, status, date range; overdue surfaced first
const getAllComplaints = asyncHandler(async (req, res) => {
  const { category, status, from, to } = req.query;
  const where = {};

  if (category) {
    if (!CATEGORIES.includes(category)) throw new ApiError(400, "Invalid category filter");
    where.category = category;
  }
  if (status) {
    if (!STATUSES.includes(status)) throw new ApiError(400, "Invalid status filter");
    where.status = status;
  }
  if (from || to) {
    where.createdAt = {};
    if (from) where.createdAt.gte = new Date(from);
    if (to) where.createdAt.lte = new Date(to);
  }

  const settings = await getOrCreateSettings();
  const complaints = await prisma.complaint.findMany({
    where,
    include: historyInclude,
    orderBy: [{ createdAt: "desc" }],
  });

  const withFlags = complaints.map((c) => withOverdueFlag(c, settings.overdueThresholdDays));
  // Overdue complaints surface at the top of the admin view, as required by spec.
  withFlags.sort((a, b) => Number(b.isOverdue) - Number(a.isOverdue));

  res.json({ complaints: withFlags, overdueThresholdDays: settings.overdueThresholdDays });
});

// PATCH /api/complaints/:id/priority  (admin)
const updatePriority = asyncHandler(async (req, res) => {
  const { priority } = req.body;
  if (!priority || !PRIORITIES.includes(priority)) {
    throw new ApiError(400, `priority must be one of: ${PRIORITIES.join(", ")}`);
  }

  const complaint = await prisma.complaint.findUnique({ where: { id: req.params.id } });
  if (!complaint) throw new ApiError(404, "Complaint not found");

  const updated = await prisma.complaint.update({
    where: { id: req.params.id },
    data: { priority },
    include: historyInclude,
  });

  const settings = await getOrCreateSettings();
  res.json({ complaint: withOverdueFlag(updated, settings.overdueThresholdDays) });
});

// PATCH /api/complaints/:id/status  (admin) - records history entry, emails resident, closes on Resolved
const updateStatus = asyncHandler(async (req, res) => {
  const { status, note } = req.body;
  if (!status || !STATUSES.includes(status)) {
    throw new ApiError(400, `status must be one of: ${STATUSES.join(", ")}`);
  }

  const complaint = await prisma.complaint.findUnique({
    where: { id: req.params.id },
    include: { resident: true },
  });
  if (!complaint) throw new ApiError(404, "Complaint not found");
  if (complaint.status === "RESOLVED") {
    throw new ApiError(400, "This complaint is resolved and closed; its status can no longer change");
  }

  const updated = await prisma.complaint.update({
    where: { id: req.params.id },
    data: {
      status,
      resolvedAt: status === "RESOLVED" ? new Date() : null,
      history: {
        create: {
          fromStatus: complaint.status,
          toStatus: status,
          note: note || null,
          actorId: req.user.id,
        },
      },
    },
    include: historyInclude,
  });

  const { subject, html } = statusChangeEmail({
    residentName: complaint.resident.name,
    complaintId: complaint.id,
    category: complaint.category,
    fromStatus: complaint.status,
    toStatus: status,
    note,
  });
  sendEmail({ to: complaint.resident.email, subject, html }).catch((e) => console.error("email error", e));

  const settings = await getOrCreateSettings();
  res.json({ complaint: withOverdueFlag(updated, settings.overdueThresholdDays) });
});

module.exports = {
  createComplaint,
  getMyComplaints,
  getComplaintById,
  getAllComplaints,
  updatePriority,
  updateStatus,
  CATEGORIES,
  PRIORITIES,
  STATUSES,
};
