const express = require("express");
const app = express();
const mongoose = require("mongoose");
const dotenv = require("dotenv").config();
const PORT = process.env.PORT || 5000;
const connectDB = process.env.CONNECT;
const API = process.env.API;
const RecipeRoute = require("./routes/RecipeRoute");
const UserRoute = require("./routes/UserRoute");
const CategoryRoute = require("./routes/CategoryRoute");
const cors = require("cors");
const path = require("path");
app.use(cors());

//connect to database
mongoose.connect(connectDB).then(() => {
  console.log("connected to DB");
  app.listen(PORT, () => {
    console.log("app is running on port", PORT);
  });
});

//middleware
//auth
app.use(express.json());
// app.use(express.urlencoded({ extended: true }));
app.use(`${API}/recipe`, RecipeRoute);
app.use(`${API}/user`, UserRoute);
app.use(`${API}/category`, CategoryRoute);
app.use("/images", express.static("public/images"));
app.use(express.static(path.join(__dirname, "public")));

//test api
app.get(`${API}home`, (req, res) => {
  res.send("hello from app food");
});
app.get("/hello", (req, res) => {
  res.send("hello");
});
