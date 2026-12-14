const Category = require("../models/Category");
const { isOwnerOrAdmin } = require("../utils/permissions");

//all categories (public)
exports.getAllCategory = async (req, res) => {
  const categories = await Category.find();
  res.status(200).json(categories);
};

//categories for the dashboard: admins see everything, users see their own
exports.getMyCategories = async (req, res) => {
  const filter = req.user.role === "admin" ? {} : { owner: req.user.id };
  const categories = await Category.find(filter).sort({ _id: -1 });
  res.status(200).json(categories);
};

exports.getCategory = async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) {
    return res.status(404).json({ message: "category not found" });
  }
  res.status(200).json(category);
};

exports.createCategory = async (req, res) => {
  try {
    const newCategory = new Category({
      name: req.body.name,
      description: req.body.description,
      image: req.file ? req.file.filename : undefined,
      owner: req.user.id,
    });

    await newCategory.save();
    res.status(201).json(newCategory);
  } catch (err) {
    console.error(err);
    res.status(400).json({ message: err.message || "Cannot create category" });
  }
};

exports.editCategory = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);

    if (!category) {
      return res.status(404).json({ message: "category not found" });
    }
    if (!isOwnerOrAdmin(req.user, category)) {
      return res
        .status(403)
        .json({ message: "You can only edit categories you added" });
    }

    if (req.body.name !== undefined) category.name = req.body.name;
    if (req.body.description !== undefined) {
      category.description = req.body.description;
    }
    if (req.file) category.image = req.file.filename;

    await category.save();
    res.status(200).json(category);
  } catch (err) {
    console.error(err);
    res.status(400).json({ message: err.message || "Cannot update category" });
  }
};

exports.deleteCategory = async (req, res) => {
  const category = await Category.findById(req.params.id);

  if (!category) {
    return res.status(404).json({ message: "category not found" });
  }
  if (!isOwnerOrAdmin(req.user, category)) {
    return res
      .status(403)
      .json({ message: "You can only delete categories you added" });
  }

  await Category.findByIdAndDelete(req.params.id);
  res.status(200).json({ message: "Category deleted successfully" });
};
