const router = require("express").Router();
const { getSettings, updateSettings } = require("../controllers/settingsController");
const { authenticate, requireRole } = require("../middleware/auth");

router.get("/", authenticate, requireRole("ADMIN"), getSettings);
router.patch("/", authenticate, requireRole("ADMIN"), updateSettings);

module.exports = router;
