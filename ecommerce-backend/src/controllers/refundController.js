const db = require("../config/db");

exports.refundOrder = async (req, res) => {
  let connection;

  try {
    const { orderId } = req.body;

    connection = await db.getConnection();
    await connection.beginTransaction();

    // 1️⃣ Get order
    const [[order]] = await connection.query(
      "SELECT * FROM orders WHERE id = ? FOR UPDATE",
      [orderId]
    );

    if (!order) {
      throw new Error("Order not found");
    }

    if (order.payment_status !== "SUCCESS") {
      throw new Error("Only paid orders can be refunded");
    }

    // 2️⃣ Get order items
    const [items] = await connection.query(
      "SELECT product_id, quantity FROM order_items WHERE order_id = ?",
      [orderId]
    );

    // 3️⃣ Restore stock
    for (let item of items) {
      await connection.query(
        "UPDATE products SET stock = stock + ? WHERE id = ?",
        [item.quantity, item.product_id]
      );
    }

    // 4️⃣ Update order status
    await connection.query(
      `UPDATE orders 
       SET status = 'CANCELLED',
           payment_status = 'REFUNDED',
           refund_status = 'REFUNDED'
       WHERE id = ?`,
      [orderId]
    );

    await connection.commit();

    res.json({ message: "Order refunded successfully" });

  } catch (error) {
    if (connection) await connection.rollback();
    console.error(error);
    res.status(400).json({ message: error.message });

  } finally {
    if (connection) connection.release();
  }
};
