const express = require("express");
const router = express.Router();

const refundController = require("../controllers/refundController");
const { protect } = require("../middleware/authMiddleware");
const { isAdmin } = require("../middleware/adminMiddleware");

router.post("/refund", protect, isAdmin, refundController.refundOrder);

module.exports = router;
