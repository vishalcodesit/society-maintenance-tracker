const router = require("express").Router();
const {
  createComplaint,
  getMyComplaints,
  getComplaintById,
  getAllComplaints,
  updatePriority,
  updateStatus,
} = require("../controllers/complaintController");
const { authenticate, requireRole } = require("../middleware/auth");
const upload = require("../middleware/upload");

router.use(authenticate);

router.post("/", requireRole("RESIDENT"), upload.single("photo"), createComplaint);
router.get("/mine", requireRole("RESIDENT"), getMyComplaints);
router.get("/", requireRole("ADMIN"), getAllComplaints);
router.get("/:id", getComplaintById);
router.patch("/:id/priority", requireRole("ADMIN"), updatePriority);
router.patch("/:id/status", requireRole("ADMIN"), updateStatus);

module.exports = router;
