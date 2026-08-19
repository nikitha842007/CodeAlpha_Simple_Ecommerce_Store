// routes/orders.js
// Order processing: turns the current cart into an order,
// decrements stock, and empties the cart — all in one DB transaction.

const express = require("express");
const db = require("../db/init");
const { requireLogin } = require("../middleware/auth");

const router = express.Router();
router.use(requireLogin);

// POST /api/orders  { shippingAddress }
router.post("/", (req, res) => {
  const { shippingAddress } = req.body;
  if (!shippingAddress || !shippingAddress.trim()) {
    return res.status(400).json({ error: "Shipping address is required." });
  }

  const cartItems = db
    .prepare(
      `SELECT ci.quantity, p.id AS product_id, p.name, p.price, p.stock
       FROM cart_items ci
       JOIN products p ON p.id = ci.product_id
       WHERE ci.user_id = ?`
    )
    .all(req.session.userId);

  if (cartItems.length === 0) {
    return res.status(400).json({ error: "Your cart is empty." });
  }

  // Check stock availability before committing
  for (const item of cartItems) {
    if (item.quantity > item.stock) {
      return res.status(400).json({ error: `Not enough stock for "${item.name}".` });
    }
  }

  const total = cartItems.reduce((sum, i) => sum + i.price * i.quantity, 0);

  const placeOrder = db.transaction(() => {
    const orderResult = db
      .prepare(
        "INSERT INTO orders (user_id, total_amount, status, shipping_address) VALUES (?, ?, 'placed', ?)"
      )
      .run(req.session.userId, total, shippingAddress.trim());

    const orderId = orderResult.lastInsertRowid;

    const insertItem = db.prepare(
      `INSERT INTO order_items (order_id, product_id, product_name, quantity, price)
       VALUES (?, ?, ?, ?, ?)`
    );
    const decrementStock = db.prepare("UPDATE products SET stock = stock - ? WHERE id = ?");

    for (const item of cartItems) {
      insertItem.run(orderId, item.product_id, item.name, item.quantity, item.price);
      decrementStock.run(item.quantity, item.product_id);
    }

    db.prepare("DELETE FROM cart_items WHERE user_id = ?").run(req.session.userId);

    return orderId;
  });

  const orderId = placeOrder();

  res.status(201).json({ message: "Order placed successfully.", orderId });
});

// GET /api/orders — order history for the logged-in user
router.get("/", (req, res) => {
  const orders = db
    .prepare("SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC")
    .all(req.session.userId);
  res.json(orders);
});

// GET /api/orders/:id — single order with line items
router.get("/:id", (req, res) => {
  const order = db
    .prepare("SELECT * FROM orders WHERE id = ? AND user_id = ?")
    .get(req.params.id, req.session.userId);

  if (!order) {
    return res.status(404).json({ error: "Order not found." });
  }

  const items = db.prepare("SELECT * FROM order_items WHERE order_id = ?").all(order.id);

  res.json({ ...order, items });
});

module.exports = router;
