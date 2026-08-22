const express = require("express");
const router = express.Router();
const Recipe = require("../controlles/RescipeControler");
const upload = require("../multer/upload");
const verfiyToken = require("../auth/auth");

router.get("/", Recipe.getAllRecipe);
router.get("/favorate", Recipe.getFavorateRecipe);
router.get("/:id", Recipe.getRecipe);
router.put("/:id/favorate", Recipe.addToFavorate);
router.post(
  "/",
  upload.single("coverImage"),
  verfiyToken,
  // upload.fields([
  //   { name: "coverImage", maxCount: 1 },
  //   { name: "images", maxCount: 5 },
  // ]),
  Recipe.createRecipe,
);
router.put("/:id", upload.single("coverImage"), verfiyToken, Recipe.editRecipe);
router.delete("/:id", verfiyToken, Recipe.deleteRecipe);
router.patch("/:id/favorate", Recipe.deletFromFavorate);

module.exports = router;
