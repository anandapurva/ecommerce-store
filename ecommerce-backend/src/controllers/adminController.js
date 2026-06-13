const db = require("../config/db");
const { canTransition } = require("../utils/orderStateMachine");

exports.getAllOrders = async (req, res) => {
  try {
    const [orders] = await db.query(
      `SELECT o.id, u.name AS user, o.total_amount, o.status, o.created_at
       FROM orders o
       JOIN users u ON o.user_id = u.id
       ORDER BY o.created_at DESC`
    );

    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch all orders" });
  }
};

exports.getRevenue = async (req, res) => {
  try {
    const [[result]] = await db.query(`
      SELECT SUM(total_amount) AS revenue
      FROM orders
      WHERE payment_status = 'SUCCESS'
    `);

    res.json({ revenue: result.revenue || 0 });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to fetch revenue" });
  }
};

exports.approveReturn = async (req, res) => {
  let connection;

  try {
    const { orderId } = req.params;

    connection = await db.getConnection();
    await connection.beginTransaction();

    const [orders] = await connection.query(
      "SELECT status FROM orders WHERE id = ?",
      [orderId]
    );

    if (orders.length === 0) {
      throw new Error("Order not found");
    }

    if (orders[0].status !== "RETURN_REQUESTED") {
      throw new Error("Return not requested");
    }

    // Restore stock
    const [items] = await connection.query(
      "SELECT product_id, quantity FROM order_items WHERE order_id = ?",
      [orderId]
    );

    for (const item of items) {
      await connection.query(
        "UPDATE products SET stock = stock + ? WHERE id = ?",
        [item.quantity, item.product_id]
      );
    }

    // Update status to RETURNED
    await connection.query(
      "UPDATE orders SET status = 'RETURNED' WHERE id = ?",
      [orderId]
    );

    await connection.commit();

    res.json({ message: "Return approved and stock restored" });

  } catch (error) {
    if (connection) await connection.rollback();
    res.status(400).json({ message: error.message });

  } finally {
    if (connection) connection.release();
  }
};

exports.updateOrderStatus = async (req, res) => {
  const { orderId } = req.params;
  const { status } = req.body;

  const [orders] = await db.query(
    "SELECT status, payment_method FROM orders WHERE id = ?",
    [orderId]
  );

  if (orders.length === 0) {
    return res.status(404).json({ message: "Order not found" });
  }

  const { status: currentStatus, payment_method } = orders[0];

  if (!canTransition(currentStatus, status, payment_method)) {
    return res.status(400).json({
      message: `Invalid transition for ${payment_method}: ${currentStatus} → ${status}`
    });
  }

  await db.query("UPDATE orders SET status = ? WHERE id = ?", [status, orderId]);

  res.json({ message: "Order status updated successfully" });
};


