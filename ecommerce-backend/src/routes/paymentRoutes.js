const express = require("express");
const router = express.Router();
const paymentController = require("../controllers/paymentController");
const { protect } = require("../middleware/authMiddleware");

router.post("/create", protect, paymentController.createPayment);
router.post("/confirm", paymentController.confirmPayment);
module.exports = router;
