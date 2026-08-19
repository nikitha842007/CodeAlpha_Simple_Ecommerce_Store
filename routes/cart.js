// routes/cart.js
// Shopping cart is stored per logged-in user in the database,
// so it persists across sessions/devices.

const express = require("express");
const db = require("../db/init");
const { requireLogin } = require("../middleware/auth");

const router = express.Router();
router.use(requireLogin); // every cart route requires a logged-in user

// GET /api/cart — list current user's cart with product details + totals
router.get("/", (req, res) => {
  const items = db
    .prepare(
      `SELECT ci.id AS cart_item_id, ci.quantity, p.*
       FROM cart_items ci
       JOIN products p ON p.id = ci.product_id
       WHERE ci.user_id = ?`
    )
    .all(req.session.userId);

  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  res.json({ items, total });
});

// POST /api/cart  { productId, quantity }
router.post("/", (req, res) => {
  const { productId, quantity = 1 } = req.body;
  const qty = Math.max(1, parseInt(quantity, 10) || 1);

  const product = db.prepare("SELECT * FROM products WHERE id = ?").get(productId);
  if (!product) {
    return res.status(404).json({ error: "Product not found." });
  }
  if (product.stock < qty) {
    return res.status(400).json({ error: `Only ${product.stock} left in stock.` });
  }

  const existing = db
    .prepare("SELECT * FROM cart_items WHERE user_id = ? AND product_id = ?")
    .get(req.session.userId, productId);

  if (existing) {
    db.prepare("UPDATE cart_items SET quantity = quantity + ? WHERE id = ?").run(qty, existing.id);
  } else {
    db.prepare("INSERT INTO cart_items (user_id, product_id, quantity) VALUES (?, ?, ?)").run(
      req.session.userId,
      productId,
      qty
    );
  }

  res.status(201).json({ message: "Added to cart." });
});

// PUT /api/cart/:cartItemId  { quantity }
router.put("/:cartItemId", (req, res) => {
  const { quantity } = req.body;
  const qty = parseInt(quantity, 10);

  const item = db
    .prepare("SELECT * FROM cart_items WHERE id = ? AND user_id = ?")
    .get(req.params.cartItemId, req.session.userId);

  if (!item) {
    return res.status(404).json({ error: "Cart item not found." });
  }

  if (qty <= 0) {
    db.prepare("DELETE FROM cart_items WHERE id = ?").run(item.id);
    return res.json({ message: "Item removed." });
  }

  db.prepare("UPDATE cart_items SET quantity = ? WHERE id = ?").run(qty, item.id);
  res.json({ message: "Quantity updated." });
});

// DELETE /api/cart/:cartItemId
router.delete("/:cartItemId", (req, res) => {
  const result = db
    .prepare("DELETE FROM cart_items WHERE id = ? AND user_id = ?")
    .run(req.params.cartItemId, req.session.userId);

  if (result.changes === 0) {
    return res.status(404).json({ error: "Cart item not found." });
  }
  res.json({ message: "Item removed." });
});

module.exports = router;
