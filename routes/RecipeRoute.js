const express = require("express");
const router = express.Router();
const Recipe = require("../controlles/RescipeControler");
const upload = require("../multer/upload");
const verfiyToken = require("../auth/auth");

router.get("/", Recipe.getAllRecipe);
router.get("/favorate", Recipe.getFavorateRecipe);
router.get("/mine", verfiyToken, Recipe.getMyRecipes);
router.get("/:id", Recipe.getRecipe);
router.put("/:id/favorate", Recipe.addToFavorate);
router.post(
  "/",
  verfiyToken,
  upload.single("coverImage"),
  Recipe.createRecipe,
);
router.put(
  "/:id",
  upload.single("coverImage"),
  verfiyToken,
  Recipe.editRecipe,
);
router.delete("/:id", verfiyToken, Recipe.deleteRecipe);
router.patch("/:id/favorate", Recipe.deletFromFavorate);

module.exports = router;
