const express = require("express");
const router = express.Router();
const { addToCart, getCart, removeFromCart, updateCart, getCartCount } = require("../controllers/cartController");
const { protect } = require("../middleware/authMiddleware");

router.post("/", protect, addToCart);
router.get("/", protect, getCart);
router.put('/', protect, updateCart);
router.delete('/:id', protect, removeFromCart);
router.get("/count", protect, getCartCount);

module.exports = router;
