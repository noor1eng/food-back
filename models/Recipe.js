const mongoose = require("mongoose");

const RecipeShema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  ingrediaint: {
    type: String,
    required: true,
  },
  instructions: {
    type: String,
    required: true,
  },
  coverImage: {
    type: String,
    required: true,
  },
  images: {
    type: [String],
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Category",
    required: true,
  },
  difficulty: {
    type: String,
    required: true,
  },
  time: {
    type: Number,
    required: true,
  },
  rating: {
    type: Number,
  },
  favorate: {
    type: Boolean,
    default: false,
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "user",
  },
});

module.exports = mongoose.model("resipe", RecipeShema);
