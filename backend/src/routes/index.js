const router = require("express").Router();

router.use("/auth", require("./authRoutes"));
router.use("/complaints", require("./complaintRoutes"));
router.use("/notices", require("./noticeRoutes"));
router.use("/dashboard", require("./dashboardRoutes"));
router.use("/settings", require("./settingsRoutes"));

module.exports = router;
