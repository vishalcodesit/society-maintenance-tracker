const prisma = require("../lib/prisma");
const asyncHandler = require("../utils/asyncHandler");
const { getOrCreateSettings } = require("./settingsController");
const { isOverdue } = require("../utils/overdue");

// GET /api/dashboard  (admin) - total by status, total by category, overdue count
const getDashboard = asyncHandler(async (req, res) => {
  const [byStatus, byCategory, all, settings] = await Promise.all([
    prisma.complaint.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.complaint.groupBy({ by: ["category"], _count: { _all: true } }),
    prisma.complaint.findMany({ select: { status: true, createdAt: true } }),
    getOrCreateSettings(),
  ]);

  const overdueCount = all.filter((c) => isOverdue(c, settings.overdueThresholdDays)).length;

  res.json({
    totalComplaints: all.length,
    byStatus: byStatus.map((s) => ({ status: s.status, count: s._count._all })),
    byCategory: byCategory.map((c) => ({ category: c.category, count: c._count._all })),
    overdueCount,
    overdueThresholdDays: settings.overdueThresholdDays,
  });
});

module.exports = { getDashboard };
