const express = require("express");
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const SECRET = process.env.SECRET || "flavoriz-dev-secret-change-me";

//get all users
exports.getAllUsers = async (req, res) => {
  const users = await User.find().select("-password");
  res.status(200).json(users);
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

  const emailValue = String(email).trim();

  let user = await User.findOne({ email: emailValue }).collation({
    locale: "en",
    strength: 2,
  });
  if (user) {
    return res.status(409).json({ message: "email is already used" });
  }

  const newUser = new User({
    name,
    email: emailValue.toLowerCase(),
    password: await bcrypt.hash(password, 10),
  });
  await newUser.save();

  const token = jwt.sign(
    {
      id: newUser._id,
      email: newUser.email,
    },
    SECRET,
    { expiresIn: "1w" },
  );

  res.status(201).json({
    token: token,
    user: {
      _id: newUser._id,
      name: newUser.name,
      email: newUser.email,
    },
  });
};

//login
exports.login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "email and password are required" });
  }

  const user = await User.findOne({ email: String(email).trim() }).collation({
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
    },
    SECRET,
    { expiresIn: "1w" },
  );

  res.status(200).json({
    successful: true,
    message: "logged in",
    token: token,
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
    },
  });
};
