const express = require("express");
const router = express.Router();
const Category = require("../controlles/CategoryController");
const upload = require("../multer/upload");
const verfiyToken = require("../auth/auth");

router.get("/", Category.getAllCategory);
router.get("/mine", verfiyToken, Category.getMyCategories);
router.get("/:id", Category.getCategory);
router.post(
  "/",
  verfiyToken,
  upload.single("image"),
  Category.createCategory,
);
router.put(
  "/:id",
  verfiyToken,
  upload.single("image"),
  Category.editCategory,
);
router.delete("/:id", verfiyToken, Category.deleteCategory);

module.exports = router;
