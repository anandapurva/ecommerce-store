const express = require("express");
const router = express.Router();
const { updateOrderStatus, getAllOrders, getRevenue, approveReturn  } = require("../controllers/adminController");
const { protect } = require("../middleware/authMiddleware");
const { isAdmin } = require("../middleware/adminMiddleware");

router.get("/orders", protect, isAdmin, getAllOrders);
router.put("/orders/status", protect, isAdmin, updateOrderStatus);
router.get("/revenue", protect, isAdmin, getRevenue);
router.put("/returns/:orderId", protect, isAdmin, approveReturn);

module.exports = router;
