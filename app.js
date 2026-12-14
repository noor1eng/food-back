const express = require("express");
const app = express();
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");

// Load variables from .env locally, or from the hosting platform's environment
require("dotenv").config({ path: path.join(__dirname, ".env"), quiet: true });

const PORT = Number(process.env.PORT || process.env.SERVER_PORT || 3000);
const API = process.env.API || "/api/v1";

// Accept the usual variable names and remove stray spaces/commas at the end
const connectDB = (
  process.env.CONNECT ||
  process.env.MONGODB_URI ||
  process.env.MONGO_URI ||
  ""
)
  .trim()
  .replace(/[,\s]+$/, "");

const RecipeRoute = require("./routes/RecipeRoute");
const UserRoute = require("./routes/UserRoute");
const CategoryRoute = require("./routes/CategoryRoute");
const User = require("./models/User");
const Recipe = require("./models/Recipe");
const Category = require("./models/Category");

//middleware
app.use(cors());
app.use(express.json());
// app.use(express.urlencoded({ extended: true }));

//routes
app.use(`${API}/recipe`, RecipeRoute);
app.use(`${API}/user`, UserRoute);
app.use(`${API}/category`, CategoryRoute);
app.use("/images", express.static("public/images"));
app.use(express.static(path.join(__dirname, "public")));

//test api
app.get(`${API}home`, (req, res) => {
  res.send("hello from app food");
});
app.get("/", (req, res) => {
  res.send("hello");
});

//diagnostics: shows db state and (with key) tests write access
app.get(`${API}/health`, async (req, res) => {
  const info = {
    status: "ok",
    dbState: mongoose.connection.readyState,
    dbName: mongoose.connection.name,
    hasSecret: Boolean(process.env.SECRET),
  };

  if (req.query.key === (process.env.DIAG_KEY || "flavoriz-diag")) {
    try {
      const collection = mongoose.connection.db.collection("__diagnostics");
      const result = await collection.insertOne({ at: new Date() });
      await collection.deleteOne({ _id: result.insertedId });
      info.writeTest = "ok";
    } catch (error) {
      info.writeTest = `failed: ${error.message}`;
    }
  }

  res.json(info);
});

//error handler (returns the real message instead of a generic 500 page)
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({
    message: err.message || "Internal server error",
  });
});

//Make sure an admin account exists and legacy content belongs to it.
//Never blocks startup: if anything goes wrong we log it and keep serving.
async function ensureAdmin() {
  try {
    const adminEmail = String(process.env.ADMIN_EMAIL || "")
      .trim()
      .toLowerCase();
    const validAccount = {
      email: { $exists: true, $ne: "" },
      password: { $exists: true, $ne: "" },
    };
    let admin = null;

    if (adminEmail) {
      const result = await User.updateOne(
        { email: adminEmail },
        { $set: { role: "admin" } },
      ).collation({ locale: "en", strength: 2 });

      if (result.matchedCount) {
        admin = await User.findOne({ ...validAccount, email: adminEmail })
          .collation({ locale: "en", strength: 2 })
          .select("_id email role");
        if (admin) {
          console.log("admin account:", admin.email);
        } else {
          console.log(
            "ADMIN_EMAIL account has no password set; skipping it:",
            adminEmail,
          );
        }
      } else {
        console.log("ADMIN_EMAIL is set but no account exists for:", adminEmail);
      }
    }

    if (!admin) {
      admin = await User.findOne({ role: "admin", ...validAccount })
        .sort({ _id: 1 })
        .select("_id email role");
    }

    if (!admin) {
      const candidate = await User.findOne(validAccount)
        .sort({ _id: 1 })
        .select("_id email role");
      if (candidate) {
        await User.updateOne(
          { _id: candidate._id },
          { $set: { role: "admin" } },
        );
        admin = candidate;
        console.log(
          "No admin found. Promoted oldest account to admin:",
          candidate.email,
        );
      }
    }

    if (admin) {
      const legacy = {
        $or: [{ owner: { $exists: false } }, { owner: null }],
      };
      const recipes = await Recipe.updateMany(legacy, {
        $set: { owner: admin._id },
      });
      const categories = await Category.updateMany(legacy, {
        $set: { owner: admin._id },
      });
      if (recipes.modifiedCount || categories.modifiedCount) {
        console.log(
          `Assigned existing content to ${admin.email}: recipes=${recipes.modifiedCount}, categories=${categories.modifiedCount}`,
        );
      }
    }
  } catch (error) {
    console.error("Admin setup skipped:", error.message);
  }
}

//connect to database
async function start() {
  if (!connectDB) {
    console.error(
      "Missing MongoDB connection string.\n" +
        "Set CONNECT in a .env file (local) or in the environment variables of your hosting panel.",
    );
    process.exit(1);
  }

  console.log("Starting with PORT env:", process.env.PORT, "| SERVER_PORT:", process.env.SERVER_PORT);

  try {
    await mongoose.connect(connectDB);
    console.log("connected to DB");
  } catch (error) {
    console.error("Could not connect to MongoDB:", error.message);
    process.exit(1);
  }

  await ensureAdmin();

  const server = app.listen(PORT, "0.0.0.0", () => {
    const addr = server.address();
    console.log(`app is running on ${addr.address}:${addr.port}`);
  });
}

start();
