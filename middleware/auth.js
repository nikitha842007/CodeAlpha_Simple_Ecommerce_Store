// middleware/auth.js
// Simple session-based auth guard for API routes.

function requireLogin(req, res, next) {
  if (!req.session || !req.session.userId) {
    return res.status(401).json({ error: "You must be logged in to do that." });
  }
  next();
}

module.exports = { requireLogin };
