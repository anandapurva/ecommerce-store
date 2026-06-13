const db = require("../config/db");

exports.createProduct = async (req, res) => {
  try {

    const { name, description, price, stock, category } = req.body;

    const image = req.file
      ? `/uploads/${req.file.filename}`
      : null;

    const [result] = await db.query(
      `INSERT INTO products
      (name, description, price, stock, category, image)
      VALUES (?, ?, ?, ?, ?, ?)`,
      [name, description, price, stock, category, image]
    );

    res.status(201).json({
      id: result.insertId,
      name,
      description,
      price,
      stock,
      category,
      image
    });

  } catch (err) {

    console.error("CREATE PRODUCT ERROR:", err);

    res.status(500).json({
      message: "Error creating product"
    });

  }
};

exports.getProducts = async (req, res) => {
  try {
    const [products] = await db.query(
      "SELECT * FROM products"
    );

    res.json(products);

  } catch (error) {
    console.error("🔥 Error:", error);

    res.status(500).json({
      message: "Error fetching products"
    });
  }
};

exports.deleteProduct = async (req, res) => {
  try {

    const id = req.params.id;

    await db.query(
      "DELETE FROM products WHERE id = ?",
      [id]
    );

    res.json({
      message: "Product deleted successfully"
    });

  } catch (err) {

    console.error(err);

    res.status(500).json({
      message: "Error deleting product"
    });

  }
};

