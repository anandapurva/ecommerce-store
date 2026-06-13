const db = require("../config/db");

exports.createPayment = async (req, res) => {
  try {
    const { orderId } = req.body;
    const userId = req.user.id;

    const [orders] = await db.query(
      "SELECT * FROM orders WHERE id = ? AND user_id = ?",
      [orderId, userId]
    );

    if (orders.length === 0) {
      return res.status(404).json({ message: "Order not found" });
    }

    const paymentId = "PAY_" + Date.now();

    res.json({
      message: "Payment initiated",
      paymentId,
      amount: orders[0].total_amount
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Payment initiation failed" });
  }
};

exports.confirmPayment = async (req, res) => {
  let connection;
  try {
    const { paymentId, orderId, status } = req.body;

    connection = await db.getConnection();
    await connection.beginTransaction();

    if (status === "SUCCESS") {
      await connection.query(
        "UPDATE orders SET payment_status = 'SUCCESS', payment_id = ?, status = 'PAID' WHERE id = ?",
        [paymentId, orderId]
      );
    } else {
      await connection.query(
        "UPDATE orders SET payment_status = 'FAILED', status = 'CANCELLED' WHERE id = ?",
        [orderId]
      );
    }

    await connection.commit();

    res.json({ message: "Payment processed" });

  } catch (error) {
    if (connection) await connection.rollback();
    console.error(error);
    res.status(500).json({ message: "Payment processing failed" });

  } finally {
    if (connection) connection.release();
  }
};
