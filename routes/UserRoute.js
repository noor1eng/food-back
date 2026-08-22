const express = require("express");
const router = express.Router();
const User = require("../controlles/UserControler");
const verfiyToken = require("../auth/auth");

router.get("/", verfiyToken, User.getAllUsers);
router.post("/login", User.login);
router.post("/register", User.register);

module.exports = router;
