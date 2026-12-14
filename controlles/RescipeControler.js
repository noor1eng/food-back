const Recipe = require("../models/Recipe");
const Category = require("../models/Category");
const { isOwnerOrAdmin } = require("../utils/permissions");

//all recipes (public)
exports.getAllRecipe = async (req, res) => {
  //category filter
  let filter = {};

  if (req.query.category) {
    const categoryDoc = await Category.findOne({ name: req.query.category });

    if (categoryDoc) {
      filter.category = categoryDoc._id;
    }
  }
  //filter by recipe
  if (req.query.search) {
    filter.title = { $regex: req.query.search, $options: "i" };
  }
  const recipes = await Recipe.find(filter).populate("category");
  res.status(200).json(recipes);
};

//recipes for the dashboard: admins see everything, users see their own
exports.getMyRecipes = async (req, res) => {
  const filter = req.user.role === "admin" ? {} : { owner: req.user.id };
  const recipes = await Recipe.find(filter)
    .populate("category")
    .sort({ _id: -1 });
  res.status(200).json(recipes);
};

exports.getRecipe = async (req, res) => {
  const recipe = await Recipe.findById(req.params.id).populate("category");
  if (!recipe) {
    return res.status(404).json({ message: "recipe not found" });
  }
  res.status(200).json(recipe);
};

exports.getFavorateRecipe = async (req, res) => {
  const favRecipe = await Recipe.find({ favorate: true }).populate("category");
  res.status(200).json(favRecipe);
};

exports.addToFavorate = async (req, res) => {
  const recipe = await Recipe.findById(req.params.id);

  if (!recipe) {
    return res.status(404).json({ message: "Recipe not found" });
  }

  recipe.favorate = !recipe.favorate;
  await recipe.save();

  res.status(200).json(recipe);
};

exports.deletFromFavorate = async (req, res) => {
  const recipe = await Recipe.findById(req.params.id);

  if (!recipe) {
    return res.status(404).json({ message: "Recipe not found" });
  }

  recipe.favorate = !recipe.favorate;
  await recipe.save();

  res.status(200).json(recipe);
};

exports.createRecipe = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "cover image is required" });
    }

    const newRecipe = new Recipe({
      title: req.body.title,
      description: req.body.description,
      ingrediaint: req.body.ingrediaint,
      instructions: req.body.instructions,
      coverImage: req.file.filename,
      difficulty: req.body.difficulty,
      category: req.body.category,
      time: req.body.time,
      rating: req.body.rating,
      favorate: req.body.favorate,
      owner: req.user.id,
    });

    await newRecipe.save();
    res.status(201).json(newRecipe);
  } catch (err) {
    console.error(err);
    res.status(400).json({ message: err.message || "Cannot create recipe" });
  }
};

exports.editRecipe = async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);

    if (!recipe) {
      return res.status(404).json({ message: "Recipe not found" });
    }
    if (!isOwnerOrAdmin(req.user, recipe)) {
      return res
        .status(403)
        .json({ message: "You can only edit recipes you added" });
    }

    const body = req.body || {};
    const updateData = {
      title: body.title,
      description: body.description,
      ingrediaint: body.ingrediaint,
      instructions: body.instructions,
      difficulty: body.difficulty,
      time: body.time,
      rating: body.rating,
      favorate: body.favorate,
    };

    if (body.category) {
      updateData.category = body.category;
    }
    if (req.file) {
      updateData.coverImage = req.file.filename;
    }

    const updated = await Recipe.findByIdAndUpdate(req.params.id, updateData, {
      returnDocument: "after",
      runValidators: true,
    });

    res.status(200).json(updated);
  } catch (err) {
    console.error(err);
    res.status(400).json({ message: err.message || "Cannot update recipe" });
  }
};

exports.deleteRecipe = async (req, res) => {
  const recipe = await Recipe.findById(req.params.id);

  if (!recipe) {
    return res.status(404).json({ message: "Recipe not found" });
  }
  if (!isOwnerOrAdmin(req.user, recipe)) {
    return res
      .status(403)
      .json({ message: "You can only delete recipes you added" });
  }

  await Recipe.findByIdAndDelete(req.params.id);
  res.status(200).json({ message: "recipe deleted successfully" });
};
