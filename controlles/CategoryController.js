const express = require("express");
const Category = require("../models/Category");

exports.getAllCategory = async (req, res) => {
  const category = await Category.find();
  if (!category) {
    return res.status(401).send("cant get Category");
  }
  res.status(201).json(category);
};

exports.getCategory = async (req, res) => {
  const CategoryId = await Category.findById(req.params.id);
  if (!CategoryId) {
    return res.status(401).send("can not get category");
  }
  res.status(201).json(CategoryId);
};

exports.createCategory = async (req, res) => {
  const newCategory = new Category({
    name: req.body.name,
    description: req.body.description,
    image: req.file.filename,
  });

  await newCategory.save();
  if (!newCategory) {
    return res.status(401).send("cannot create category");
  }
  res.status(201).json(newCategory);
};

exports.editCategory = async (req, res) => {
  // إذا رفع Cover جديد
  if (req.files?.image) {
    category.image = req.files.image[0].filename;
  }

  const category = await Category.findByIdAndUpdate(
    req.params.id,
    {
      name: req.body.name,
      description: req.body.description,
    },
    { new: true },
  );
  if (!category) {
    return res.status(404).json({
      message: "category not found",
    });
  }

  res.status(201).json(category);
};

exports.deleteCategory = async (req, res) => {
  await Category.findByIdAndDelete(req.params.id);
  res.status(201).json("Category deleted successfully");
};
