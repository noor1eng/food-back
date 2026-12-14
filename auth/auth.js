//jsonwebtoken auth
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const SECRET = process.env.SECRET || "flavoriz-dev-secret-change-me";

async function verfiyToken(req, res, next) {
  const header = req.headers["authorization"];

  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Access denied" });
  }

  const token = header.slice(7);

  try {
    const decoded = jwt.verify(token, SECRET);
    const user = await User.findById(decoded.id).select("_id email role");

    if (!user) {
      return res.status(401).json({ message: "invalid token" });
    }

    req.user = {
      id: String(user._id),
      email: user.email,
      role: user.role === "admin" ? "admin" : "user",
    };
    next();
  } catch (err) {
    return res.status(401).json({ message: "invalid token" });
  }
}

function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({ message: "Admin access required" });
  }
  next();
}

module.exports = verfiyToken;
module.exports.requireAdmin = requireAdmin;
