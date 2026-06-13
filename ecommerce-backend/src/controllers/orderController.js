const db = require("../config/db");
const razorpay = require('../config/razorpay');
const crypto = require('crypto');

exports.placeOrder = async (req, res) => {
  let connection;

  try {
    console.log("👉 Place order API hit");

    const userId = req.user.id;

    connection = await db.getConnection();
    console.log("✅ DB connection acquired");

    await connection.beginTransaction();
    console.log("✅ Transaction started");

    const [cartItems] = await connection.query(
      `SELECT c.product_id, c.quantity, p.price, p.stock
       FROM cart c
       JOIN products p ON c.product_id = p.id
       WHERE c.user_id = ?`,
      [userId]
    );

    console.log("🛒 Cart items:", cartItems);

    if (!cartItems || cartItems.length === 0) {
      throw new Error("Cart is empty");
    }

    let totalAmount = 0;

    for (let item of cartItems) {
      if (item.stock < item.quantity) {
        throw new Error("Insufficient stock");
      }
      totalAmount += item.price * item.quantity;
    }

    const { payment_method, payment_id } = req.body;

    let payment_status = 'PENDING';

    if (payment_method === 'ONLINE') {
      payment_status = 'PAID';
    }

    const [orderResult] = await connection.query(
      `INSERT INTO orders 
      (user_id, total_amount, status, payment_status, payment_method, payment_id) 
      VALUES (?, ?, ?, ?, ?, ?)`,
      [
        userId,
        totalAmount,
        'PLACED',
        payment_method === 'ONLINE' ? 'PAID' : 'PENDING',
        payment_method,
        payment_id || null
      ]
    );


    const orderId = orderResult.insertId;
    console.log("📦 Order created:", orderId);

    for (let item of cartItems) {
      await connection.query(
        "INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)",
        [orderId, item.product_id, item.quantity, item.price]
      );

      await connection.query(
        "UPDATE products SET stock = stock - ? WHERE id = ?",
        [item.quantity, item.product_id]
      );
    }

    await connection.query(
      "DELETE FROM cart WHERE user_id = ?",
      [userId]
    );

    await connection.commit();
    console.log("✅ Transaction committed");

    res.json({
      message: "Order placed successfully",
      orderId,
      totalAmount
    });

  } catch (error) {
  console.error("❌ Order error:", error.message);

  if (connection) {
    await connection.rollback();
  }

  res.status(500).json({ message: error.message });

} finally {
  if (connection) {
    connection.release();
    console.log("🔄 Connection released");
  }
}
};

exports.getMyOrders = async (req, res) => {
  try {
    const userId = req.user.id;

    const [orders] = await db.query(
      `SELECT o.id, o.total_amount, o.status, o.payment_status, o.created_at
       FROM orders o
       WHERE o.user_id = ?
       ORDER BY o.created_at DESC`,
      [userId]
    );

    for (let order of orders) {
      const [items] = await db.query(
        `SELECT p.name, oi.quantity, oi.price
         FROM order_items oi
         JOIN products p ON oi.product_id = p.id
         WHERE oi.order_id = ?`,
        [order.id]
      );

      order.items = items;
    }

    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch orders" });
  }
};

exports.cancelOrder = async (req, res) => {
  let connection;

  try {
    const userId = req.user.id;
    const orderId = req.params.orderId;

    connection = await db.getConnection();
    await connection.beginTransaction();

    // 1️⃣ Get order
    const [orders] = await connection.query(
      "SELECT status, created_at FROM orders WHERE id = ? AND user_id = ?",
      [orderId, userId]
    );

    if (orders.length === 0) {
      throw new Error("Order not found");
    }

    const order = orders[0];

    // 2️⃣ Real e-commerce cancel rules
    if (order.status === "CANCELLED") {
      throw new Error("Order already cancelled");
    }

    if (order.status === "SHIPPED" || order.status === "DELIVERED") {
      throw new Error("Order cannot be cancelled after shipping");
    }

    // 3️⃣ Time window (30 minutes)
    const CANCEL_WINDOW_MINUTES = 30;
    const orderTime = new Date(order.created_at);
    const now = new Date();
    const diffMinutes = (now - orderTime) / (1000 * 60);

    if (diffMinutes > CANCEL_WINDOW_MINUTES) {
      throw new Error("Cancel window expired (30 minutes passed)");
    }

    // 4️⃣ Restore stock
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

    // 5️⃣ Update order status
    await connection.query(
      "UPDATE orders SET status = 'CANCELLED' WHERE id = ?",
      [orderId]
    );

    await connection.commit();

    res.json({ message: "Order cancelled successfully" });

  } catch (error) {
    if (connection) await connection.rollback();
    res.status(400).json({ message: error.message });

  } finally {
    if (connection) connection.release();
  }
};

exports.requestReturn = async (req, res) => {
  try {
    const userId = req.user.id;
    const orderId = req.params.orderId;

    const [orders] = await db.query(
      "SELECT status, created_at FROM orders WHERE id = ? AND user_id = ?",
      [orderId, userId]
    );

    if (orders.length === 0) {
      return res.status(404).json({ message: "Order not found" });
    }

    const order = orders[0];

    // ✅ Only delivered orders can be returned
    if (order.status !== "DELIVERED") {
      return res.status(400).json({
        message: "Return allowed only after delivery"
      });
    }

    // ✅ Return window (example: 7 days)
    const RETURN_WINDOW_DAYS = 7;
    const deliveredTime = new Date(order.created_at);
    const now = new Date();
    const diffDays = (now - deliveredTime) / (1000 * 60 * 60 * 24);

    if (diffDays > RETURN_WINDOW_DAYS) {
      return res.status(400).json({
        message: "Return window expired (7 days passed)"
      });
    }

    // Update status
    await db.query(
      "UPDATE orders SET status = 'RETURN_REQUESTED' WHERE id = ?",
      [orderId]
    );

    res.json({ message: "Return request submitted" });

  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};


exports.createRazorpayOrder = async (req, res) => {
  try {
    const { amount } = req.body;

    const options = {
      amount: amount * 100, // ₹ → paise
      currency: "INR",
      receipt: "receipt_" + Date.now()
    };

    const order = await razorpay.orders.create(options);

    res.json(order);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error creating Razorpay order" });
  }
};

exports.verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    const body = razorpay_order_id + "|" + razorpay_payment_id;

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(body.toString())
      .digest("hex");

    if (expectedSignature === razorpay_signature) {
      res.json({ success: true });
    } else {
      res.status(400).json({ success: false });
    }

  } catch (error) {
    res.status(500).json({ message: "Verification failed" });
  }
};

exports.getOrderById = async (req, res) => {
  try {
    const orderId = req.params.id;

    const [rows] = await db.query(
      "SELECT * FROM orders WHERE id = ?",
      [orderId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "Order not found" });
    }

    res.json(rows[0]);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching order" });
  }
};


// For Admin Dashboard

exports.getAllOrders = async (req, res) => {
  try {
    const [orders] = await db.query(`
      SELECT o.id, o.user_id, o.total_amount, o.status, o.payment_status, o.return_status, o.created_at
      FROM orders o
      ORDER BY o.created_at DESC
    `);

    res.json(orders);

  } catch (error) {
    res.status(500).json({ message: "Error fetching orders" });
  }
};

// exports.updateOrderStatus = async (req, res) => {
//   try {
//     const { status } = req.body;
//     const orderId = req.params.id;

//     await db.query(
//       "UPDATE orders SET status = ? WHERE id = ?",
//       [status, orderId]
//     );

//     res.json({ message: "Status updated" });

//   } catch (error) {
//     res.status(500).json({ message: "Update failed" });
//   }
// };

exports.updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const orderId = req.params.id;

    if (status === 'DELIVERED') {
      await db.query(
        "UPDATE orders SET status = ?, payment_status = 'PAID' WHERE id = ?",
        [status, orderId]
      );
    } else if (status === 'CANCELLED') {
      await db.query(
        "UPDATE orders SET status = ?, payment_status = 'REFUNDED' WHERE id = ?",
        [status, orderId]
      );
    } else {
      await db.query(
        "UPDATE orders SET status = ? WHERE id = ?",
        [status, orderId]
      );
    }

    res.json({ message: "Status updated" });

  } catch (error) {
    res.status(500).json({ message: "Update failed" });
  }
};

// Approve / Reject Return
// exports.handleReturn = async (req, res) => {
//   try {
//     const { action } = req.body;
//     const orderId = req.params.id;

//     if (action === 'APPROVED') {
//       await db.query(
//         "UPDATE orders SET return_status = 'APPROVED', status = 'RETURNED' WHERE id = ?",
//         [orderId]
//       );
//     } else {
//       await db.query(
//         "UPDATE orders SET return_status = 'REJECTED' WHERE id = ?",
//         [orderId]
//       );
//     }

//     res.json({ message: `Return ${action}` });

//   } catch (error) {
//     res.status(500).json({ message: "Return update failed" });
//   }
// };


exports.handleReturn = async (req, res) => {
  try {
    const { action } = req.body;
    const orderId = req.params.id;

    if (action === 'APPROVED') {
      await db.query(
        "UPDATE orders SET return_status = 'APPROVED', status = 'RETURNED', payment_status = 'REFUNDED' WHERE id = ?",
        [orderId]
      );
    } else {
      await db.query(
        "UPDATE orders SET return_status = 'REJECTED' WHERE id = ?",
        [orderId]
      );
    }

    res.json({ message: `Return ${action}` });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Return update failed" });
  }
};





