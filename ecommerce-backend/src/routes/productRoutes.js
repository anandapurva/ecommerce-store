const express = require("express");
const router = express.Router();

const {
  createProduct,
  getProducts,
  deleteProduct
} = require("../controllers/productController");

const {
  protect,
  adminOnly
} = require("../middleware/authMiddleware");
const upload = require('../middleware/uploadMiddleware');
router.get("/", getProducts);
router.post("/", protect, adminOnly, upload.single("image"), createProduct);
router.delete("/:id", protect, adminOnly, deleteProduct);

module.exports = router;
