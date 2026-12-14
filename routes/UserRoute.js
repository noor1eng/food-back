const express = require("express");
const router = express.Router();
const User = require("../controlles/UserControler");
const verfiyToken = require("../auth/auth");

router.get("/me", verfiyToken, User.me);
router.get("/", verfiyToken, verfiyToken.requireAdmin, User.getAllUsers);
router.put(
  "/:id/role",
  verfiyToken,
  verfiyToken.requireAdmin,
  User.updateUserRole,
);
router.post("/login", User.login);
router.post("/register", User.register);

module.exports = router;
