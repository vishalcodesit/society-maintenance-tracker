const prisma = require("../lib/prisma");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");
const { sendEmail, importantNoticeEmail } = require("../services/emailService");

// GET /api/notices - important notices pinned to the top, then newest first
const getNotices = asyncHandler(async (req, res) => {
  const notices = await prisma.notice.findMany({
    include: { postedBy: { select: { id: true, name: true } } },
    orderBy: [{ isImportant: "desc" }, { createdAt: "desc" }],
  });
  res.json({ notices });
});

// POST /api/notices  (admin)
const createNotice = asyncHandler(async (req, res) => {
  const { title, content, isImportant } = req.body;
  if (!title || !title.trim()) throw new ApiError(400, "title is required");
  if (!content || !content.trim()) throw new ApiError(400, "content is required");

  const notice = await prisma.notice.create({
    data: {
      title: title.trim(),
      content: content.trim(),
      isImportant: Boolean(isImportant),
      postedById: req.user.id,
    },
    include: { postedBy: { select: { id: true, name: true } } },
  });

  if (notice.isImportant) {
    const residents = await prisma.user.findMany({
      where: { role: "RESIDENT" },
      select: { name: true, email: true },
    });
    residents.forEach((resident) => {
      const { subject, html } = importantNoticeEmail({
        residentName: resident.name,
        title: notice.title,
        content: notice.content,
      });
      sendEmail({ to: resident.email, subject, html }).catch((e) => console.error("email error", e));
    });
  }

  res.status(201).json({ notice });
});

// DELETE /api/notices/:id  (admin)
const deleteNotice = asyncHandler(async (req, res) => {
  const notice = await prisma.notice.findUnique({ where: { id: req.params.id } });
  if (!notice) throw new ApiError(404, "Notice not found");
  await prisma.notice.delete({ where: { id: req.params.id } });
  res.json({ message: "Notice deleted" });
});

module.exports = { getNotices, createNotice, deleteNotice };
