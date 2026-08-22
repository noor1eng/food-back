const express = require("express");
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

//get all users
exports.getAllUsers = async (req, res) => {
  const Users = await User.find();
  if (!Users) {
    return res.status(401).send("cant get recipes");
  }
  res.status(201).json(Users);
};

//regitser
exports.register = async (req, res) => {
  const { email, password, name } = req.body;

  if (!email || !password) {
    return res.status(400).send("email and password are required");
  }

  let user = await User.findOne({ email: req.body.email });
  if (user) {
    return res.status(401).send("email is alreay used");
  }
  const newUser = new User({
    name,
    email,
    password: await bcrypt.hash(password, 10),
  });
  await newUser.save();
  const secret = process.env.SECRET;
  const token = jwt.sign(
    {
      id: newUser._id,
      email: newUser.email,
      // role: newUser.role,
    },
    secret,
    { expiresIn: "1w" },
  );
  res.json({
    token: token,
    newUser,
  });
};

//login
exports.login = async (req, res) => {
  let user = await User.findOne({ email: req.body.email });
  if (!user) {
    return res.status(401).send("user not found");
  }
  const isMatch = await bcrypt.compare(req.body.password, user.password);
  if (user && isMatch) {
    const secret = process.env.SECRET;
    const token = jwt.sign(
      {
        id: user._id,
        email: user.email,
        role: user.role,
      },
      secret,
      { expiresIn: "1w" },
    );
    res.status(200).json({
      successful: true,
      message: "loged in",
      token: token,
      user: user,
    });
  } else {
    return res.status(400).json({
      successful: false,
      message: "email or password is incorect",
    });
  }
};
