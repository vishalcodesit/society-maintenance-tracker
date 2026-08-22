const router = require("express").Router();
const { getDashboard } = require("../controllers/dashboardController");
const { authenticate, requireRole } = require("../middleware/auth");

router.get("/", authenticate, requireRole("ADMIN"), getDashboard);

module.exports = router;
