const express = require("express");
const router = express.Router();
const { 
        placeOrder, getMyOrders, cancelOrder, requestReturn, 
        getAllOrders, updateOrderStatus, handleReturn, createRazorpayOrder,
        verifyPayment, getOrderById
    } = require("../controllers/orderController");
const { protect } = require("../middleware/authMiddleware");

router.post("/", protect, placeOrder);
router.get("/my", protect, getMyOrders);
router.put("/cancel/:orderId", protect, cancelOrder);
router.put("/return/:orderId", protect, requestReturn);
router.post('/create-payment', protect, createRazorpayOrder);
router.post('/verify-payment', protect, verifyPayment);


// For Admin Dashboard
router.get('/admin', protect, getAllOrders);
router.put('/status/:id', protect, updateOrderStatus);
router.put('/admin/return/:id', protect, handleReturn);


router.get('/:id', protect, getOrderById);
module.exports = router;
