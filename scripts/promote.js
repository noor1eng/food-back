// Promote an existing account to admin.
// Usage:
//   node scripts/promote.js user@example.com
//   node scripts/promote.js user@example.com user
require("dotenv").config();
const mongoose = require("mongoose");
const path = require("path");
const User = require(path.join(__dirname, "..", "models", "User"));

const MONGO_URI = (
  process.env.CONNECT ||
  process.env.MONGODB_URI ||
  process.env.MONGO_URI ||
  ""
)
  .trim()
  .replace(/[,\s]+$/, "");

const email = String(process.argv[2] || "")
  .trim()
  .toLowerCase();
const role = String(process.argv[3] || "admin")
  .trim()
  .toLowerCase();

async function main() {
  if (!MONGO_URI) {
    console.error("Missing MongoDB connection string (CONNECT).");
    process.exit(1);
  }
  if (!email) {
    console.error("Usage: node scripts/promote.js <email> [admin|user]");
    process.exit(1);
  }
  if (!["admin", "user"].includes(role)) {
    console.error("Role must be 'admin' or 'user'.");
    process.exit(1);
  }

  await mongoose.connect(MONGO_URI);
  const user = await User.findOneAndUpdate(
    { email },
    { $set: { role } },
    { new: true },
  ).select("-password");

  if (!user) {
    console.error(`No account found for ${email}`);
  } else {
    console.log(`${user.email} is now ${user.role}`);
  }

  await mongoose.disconnect();
}

main().catch(async (err) => {
  console.error(err.message);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
