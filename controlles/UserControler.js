const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const SECRET = process.env.SECRET || "flavoriz-dev-secret-change-me";

function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

function publicUser(user) {
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role || "user",
  };
}

//get all users (admin only)
exports.getAllUsers = async (req, res) => {
  const users = await User.find().select("-password").sort({ _id: 1 });
  res.status(200).json(users);
};

//current signed-in user
exports.me = async (req, res) => {
  const user = await User.findById(req.user.id).select("-password");
  if (!user) {
    return res.status(404).json({ message: "user not found" });
  }
  res.status(200).json({ user: publicUser(user) });
};

//regitser
exports.register = async (req, res) => {
  const { email, password, name } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "email and password are required" });
  }
  if (!name) {
    return res.status(400).json({ message: "name is required" });
  }

  const emailValue = normalizeEmail(email);

  const existing = await User.findOne({ email: emailValue }).collation({
    locale: "en",
    strength: 2,
  });
  if (existing) {
    return res.status(409).json({ message: "email is already used" });
  }

  const adminEmail = normalizeEmail(process.env.ADMIN_EMAIL);
  const role = adminEmail && emailValue === adminEmail ? "admin" : "user";

  const newUser = new User({
    name: String(name).trim(),
    email: emailValue,
    password: await bcrypt.hash(password, 10),
    role,
  });
  await newUser.save();

  const token = jwt.sign(
    {
      id: newUser._id,
      email: newUser.email,
      role: newUser.role,
    },
    SECRET,
    { expiresIn: "1w" },
  );

  res.status(201).json({
    token: token,
    user: publicUser(newUser),
  });
};

//login
exports.login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "email and password are required" });
  }

  const user = await User.findOne({ email: normalizeEmail(email) }).collation({
    locale: "en",
    strength: 2,
  });
  if (!user) {
    return res.status(401).json({
      successful: false,
      message: "email or password is incorrect",
    });
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    return res.status(401).json({
      successful: false,
      message: "email or password is incorrect",
    });
  }

  const token = jwt.sign(
    {
      id: user._id,
      email: user.email,
      role: user.role || "user",
    },
    SECRET,
    { expiresIn: "1w" },
  );

  res.status(200).json({
    successful: true,
    message: "logged in",
    token: token,
    user: publicUser(user),
  });
};

//change a user role (admin only)
exports.updateUserRole = async (req, res) => {
  const { role } = req.body;

  if (!["admin", "user"].includes(role)) {
    return res.status(400).json({ message: "role must be admin or user" });
  }

  const result = await User.updateOne(
    { _id: req.params.id },
    { $set: { role } },
  );

  if (!result.matchedCount) {
    return res.status(404).json({ message: "user not found" });
  }

  const user = await User.findById(req.params.id).select("-password");

  res.status(200).json({ user: publicUser(user) });
};
