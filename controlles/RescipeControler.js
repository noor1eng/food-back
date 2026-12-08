const express = require("express");
const Recipe = require("../models/Recipe");
const Category = require("../models/Category");

exports.getAllRecipe = async (req, res) => {
  //category filter
  let filter = {};

  if (req.query.category) {
    // أولاً جيب الـ category object عشان تاخذ الـ ID
    const categoryDoc = await Category.findOne({ name: req.query.category });

    if (categoryDoc) {
      filter.category = categoryDoc._id; // هلق بتبعت ObjectId صح
    }
  }
  //filter by recipe
  if (req.query.search) {
    filter.title = { $regex: req.query.search, $options: "i" };
  }
  const Recipes = await Recipe.find(filter).populate("category");
  if (!Recipes) {
    return res.status(401).send("cant get recipes");
  }
  res.status(201).json(Recipes);
};

exports.getRecipe = async (req, res) => {
  const recipe = await Recipe.findById(req.params.id).populate("category");
  if (!recipe) {
    return res.status(401).send("can not get recipe");
  }
  res.status(201).json(recipe);
};

exports.getFavorateRecipe = async (req, res) => {
  const favRecipe = await Recipe.find({ favorate: true });
  if (!favRecipe) {
    return res.status(401).send("cannot find recipe");
  }
  res.status(201).json(favRecipe);
};

exports.addToFavorate = async (req, res) => {
  const recipe = await Recipe.findById(req.params.id);

  if (!recipe) {
    return res.status(404).json({ message: "Recipe not found" });
  }

  const favRecipe = await Recipe.findByIdAndUpdate(
    req.params.id,
    { favorate: !recipe.favorate }, // ← toggle
    { new: true },
  );

  res.status(200).json(favRecipe);
};

exports.deletFromFavorate = async (req, res) => {
  const recipe = await Recipe.findById(req.params.id);

  if (!recipe) {
    return res.status(404).json({ message: "Recipe not found" });
  }

  const favRecipe = await Recipe.findByIdAndUpdate(
    req.params.id,
    { favorate: !recipe.favorate }, // ← toggle
    { new: true },
  );

  res.status(200).json(favRecipe);
};

exports.createRecipe = async (req, res) => {
  try {
    // const galleryFiles = req.files?.images || [];

    const newRecipe = new Recipe({
      title: req.body.title,
      description: req.body.description,
      ingrediaint: req.body.ingrediaint, // consider renaming to "ingredients"
      instructions: req.body.instructions,
      coverImage: req.file.filename, // req.file مباشرة      images: galleryFiles.map((file) => file.filename),
      difficulty: req.body.difficulty, // consider renaming to "difficulty",
      category: req.body.category,
      // images: galleryFiles.map((file) => file.filename),
      time: req.body.time,
      rating: req.body.rating,
      favorate: req.body.favorate,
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

    if (req.file) {
      updateData.coverImage = req.file.filename;
    }

    const recipe = await Recipe.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
    });

    if (!recipe) {
      return res.status(404).json({
        message: "Recipe not found",
      });
    }

    res.status(200).json(recipe);
  } catch (err) {
    console.error(err);
    res.status(400).json({ message: err.message || "Cannot update recipe" });
  }
};

exports.deleteRecipe = async (req, res) => {
  await Recipe.findByIdAndDelete(req.params.id);
  res.status(201).json("recipe deleted successfully");
};
