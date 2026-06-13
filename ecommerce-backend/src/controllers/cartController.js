const db = require("../config/db");

exports.addToCart = async (req, res) => {
  try {
    const userId = req.user.id;
    const { product_id, quantity } = req.body;

    await db.query(
      "INSERT INTO cart (user_id, product_id, quantity) VALUES (?, ?, ?)",
      [userId, product_id, quantity]
    );

    res.json({ message: "Added to cart" });

  } catch (error) {
    res.status(500).json({ message: "Error adding to cart" });
  }
};

exports.getCart = async (req, res) => {
  try {
    const userId = req.user.id;

    const [rows] = await db.query(
      `SELECT c.id, c.product_id, p.name, p.price, c.quantity
       FROM cart c
       JOIN products p ON c.product_id = p.id
       WHERE c.user_id = ?`,
      [userId]
    );

    res.json(rows);

  } catch (error) {
    res.status(500).json({ message: "Error fetching cart" });
  }
};

exports.updateCart = async (req, res) => {
  try {
    const userId = req.user.id;
    const { product_id, quantity } = req.body;

    await db.query(
      "UPDATE cart SET quantity = ? WHERE user_id = ? AND product_id = ?",
      [quantity, userId, product_id]
    );

    res.json({ message: "Cart updated" });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error updating cart" });
  }
};


exports.removeFromCart = async (req, res) => {
  try {
    const cartId = req.params.id;

    await db.query(
      "DELETE FROM cart WHERE id = ?",
      [cartId]
    );

    res.json({ message: "Item removed from cart" });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error removing item" });
  }
};

exports.getCartCount = async (req, res) => {
  try {

    const userId = req.user.id;

    const [rows] = await db.query(
      `SELECT SUM(quantity) AS count
       FROM cart
       WHERE user_id = ?`,
      [userId]
    );

    res.json({
      count: rows[0].count || 0
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Error getting cart count"
    });
  }
};

