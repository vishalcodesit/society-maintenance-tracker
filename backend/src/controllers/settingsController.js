const prisma = require("../lib/prisma");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");

const DEFAULT_THRESHOLD = Number(process.env.DEFAULT_OVERDUE_THRESHOLD_DAYS) || 3;

// Settings is a singleton row (id=1). Created lazily on first access.
async function getOrCreateSettings() {
  let settings = await prisma.setting.findUnique({ where: { id: 1 } });
  if (!settings) {
    settings = await prisma.setting.create({
      data: { id: 1, overdueThresholdDays: DEFAULT_THRESHOLD },
    });
  }
  return settings;
}

// GET /api/settings
const getSettings = asyncHandler(async (req, res) => {
  const settings = await getOrCreateSettings();
  res.json({ settings });
});

// PATCH /api/settings  (admin only)
const updateSettings = asyncHandler(async (req, res) => {
  const { overdueThresholdDays } = req.body;
  const value = Number(overdueThresholdDays);
  if (!Number.isInteger(value) || value < 1) {
    throw new ApiError(400, "overdueThresholdDays must be a positive integer");
  }

  await getOrCreateSettings();
  const settings = await prisma.setting.update({
    where: { id: 1 },
    data: { overdueThresholdDays: value },
  });
  res.json({ settings });
});

module.exports = { getSettings, updateSettings, getOrCreateSettings, DEFAULT_THRESHOLD };
