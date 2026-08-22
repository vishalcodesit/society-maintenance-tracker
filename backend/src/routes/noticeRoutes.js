const router = require("express").Router();
const { getNotices, createNotice, deleteNotice } = require("../controllers/noticeController");
const { authenticate, requireRole } = require("../middleware/auth");

router.use(authenticate);

router.get("/", getNotices);
router.post("/", requireRole("ADMIN"), createNotice);
router.delete("/:id", requireRole("ADMIN"), deleteNotice);

module.exports = router;
