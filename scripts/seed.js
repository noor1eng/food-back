// scripts/seed.js
// تشغيل:   node scripts/seed.js          (يضيف بدون ما يحذف شي)
//          node scripts/seed.js --reset  (يمسح الوصفات والفئات أولاً ثم يضيف)
require("dotenv").config();
const mongoose = require("mongoose");

// عدّل المسارات حسب مشروعك
const Recipe = require("../models/Recipe");
const Category = require("../models/Category");

const MONGO_URI = process.env.CONNECT;

/* ───────── الفئات (نفس أسماء الفلاتر عندك) ───────── */
const CATEGORIES = [
  {
    name: "Appetizers",
    description: "Small bites to start the meal",
    image: "cat-appetizers.jpg",
  },
  {
    name: "Main Courses",
    description: "Hearty dishes for lunch and dinner",
    image: "cat-main.jpg",
  },
  {
    name: "Salads & Sides",
    description: "Fresh and simple companions",
    image: "cat-salads.jpg",
  },
  {
    name: "Vegetarian",
    description: "Meat-free favorites",
    image: "cat-vegetarian.jpg",
  },
  {
    name: "International",
    description: "Flavors from around the world",
    image: "cat-international.jpg",
  },
  {
    name: "Desserts",
    description: "Something sweet to finish",
    image: "cat-desserts.jpg",
  },
  {
    name: "Healthy Eats",
    description: "Light, balanced and tasty",
    image: "cat-healthy.jpg",
  },
  {
    name: "Quick & Easy",
    description: "Ready in under 30 minutes",
    image: "cat-quick.jpg",
  },
];

/* ───────── الوصفات ─────────
   ingrediaint: مفصولة بفواصل
   instructions: كل خطوة بسطر جديد (\n)
   coverImage / images: أسماء ملفات لازم تكون موجودة بمجلد الصور اللي بيخدمه السيرفر */
const RECIPES = [
  {
    title: "Creamy Garlic Chicken Pasta",
    description:
      "Silky garlic and parmesan sauce tossed through tagliatelle with grilled chicken. A weeknight dinner that feels like a treat.",
    ingrediaint:
      "200g pasta, 2 chicken breasts, 1 cup heavy cream, 1/2 cup grated parmesan, 2 cloves garlic, 1 tbsp olive oil, salt and black pepper, fresh parsley",
    instructions: [
      "Cook the pasta according to the package instructions, then drain.",
      "Season the chicken with salt and pepper and grill until golden and cooked through.",
      "Saute the garlic in olive oil until fragrant.",
      "Pour in the cream, simmer gently, then stir in the parmesan until smooth.",
      "Toss the pasta and chicken in the sauce and garnish with parsley.",
    ].join("\n"),
    coverImage: "creamy-pasta.jpg",
    images: ["creamy-pasta-2.jpg", "creamy-pasta-3.jpg"],
    category: "Main Courses",
    difficulty: "Easy",
    time: 25,
    rating: 4.8,
  },
  {
    title: "Avocado Tahini Salad",
    description:
      "Creamy avocado, crunchy cucumber and a lemony tahini dressing. Ready in minutes and keeps you full.",
    ingrediaint:
      "2 avocados, 1 cucumber, 2 tomatoes, 3 tbsp tahini, 1 lemon, 1 clove garlic, salt, olive oil",
    instructions: [
      "Dice the avocados, cucumber and tomatoes.",
      "Whisk the tahini with lemon juice, garlic, salt and a splash of water until pourable.",
      "Combine the vegetables, drizzle with the dressing and finish with olive oil.",
    ].join("\n"),
    coverImage: "avocado-salad.jpg",
    images: [],
    category: "Salads & Sides",
    difficulty: "Easy",
    time: 15,
    rating: 4.9,
  },
  {
    title: "Pan-Seared Salmon with Lemon Butter",
    description:
      "Crispy-skinned salmon finished in a bright lemon butter sauce.",
    ingrediaint:
      "2 salmon fillets, 2 tbsp butter, 1 lemon, 2 cloves garlic, salt, black pepper, fresh dill",
    instructions: [
      "Pat the salmon dry and season both sides.",
      "Sear skin-side down in a hot pan for 4 minutes without moving it.",
      "Flip, add butter and garlic, and baste for 2 more minutes.",
      "Squeeze over the lemon and finish with dill.",
    ].join("\n"),
    coverImage: "grilled-salmon.jpg",
    images: ["grilled-salmon-2.jpg"],
    category: "Healthy Eats",
    difficulty: "Medium",
    time: 25,
    rating: 4.9,
  },
  {
    title: "Fluffy Buttermilk Pancakes",
    description:
      "Tall, golden pancakes that stay soft for hours. Serve with maple syrup and fruit.",
    ingrediaint:
      "2 cups flour, 2 tbsp sugar, 2 tsp baking powder, 1/2 tsp salt, 2 cups buttermilk, 2 eggs, 4 tbsp melted butter",
    instructions: [
      "Whisk the dry ingredients together in a large bowl.",
      "Mix the buttermilk, eggs and melted butter, then pour into the dry ingredients.",
      "Stir until just combined; a few lumps are fine.",
      "Cook spoonfuls on a buttered pan until bubbles form, flip and cook until golden.",
    ].join("\n"),
    coverImage: "pancakes.jpg",
    images: [],
    category: "Quick & Easy",
    difficulty: "Easy",
    time: 20,
    rating: 4.8,
  },
  {
    title: "Spicy Korean Kimchi",
    description:
      "Sour, spicy and deeply savory. A homemade ferment that gets better every day.",
    ingrediaint:
      "1 napa cabbage, 1/2 cup coarse salt, 4 tbsp gochugaru, 6 cloves garlic, 1 tbsp grated ginger, 1 tbsp fish sauce, 1 tbsp sugar, 4 green onions",
    instructions: [
      "Cut the cabbage, salt it generously and leave for 2 hours, then rinse well.",
      "Mix gochugaru, garlic, ginger, fish sauce and sugar into a paste.",
      "Toss the cabbage and green onions in the paste until fully coated.",
      "Pack into a jar, press down and leave at room temperature for 2 days before refrigerating.",
    ].join("\n"),
    coverImage: "kimchi.jpg",
    images: ["kimchi-2.jpg", "kimchi-3.jpg"],
    category: "International",
    difficulty: "Hard",
    time: 180,
    rating: 4.6,
  },
  {
    title: "Flat Noodles with Shrimp and Veggies",
    description:
      "A hot wok, a few vegetables and juicy shrimp. Dinner in ten minutes flat.",
    ingrediaint:
      "200g flat rice noodles, 250g shrimp, 1 bell pepper, 1 carrot, 3 tbsp soy sauce, 1 tbsp oyster sauce, 2 cloves garlic, 1 tbsp oil",
    instructions: [
      "Soak the noodles in hot water until just tender, then drain.",
      "Stir-fry the garlic and shrimp in a very hot wok for 2 minutes.",
      "Add the vegetables and cook for 2 more minutes.",
      "Add the noodles, soy sauce and oyster sauce and toss until glossy.",
    ].join("\n"),
    coverImage: "shrimp-noodles.jpg",
    images: [],
    category: "Quick & Easy",
    difficulty: "Medium",
    time: 15,
    rating: 4.4,
  },
  {
    title: "Roasted Cauliflower Steak with Chimichurri",
    description:
      "Thick cauliflower slabs roasted until caramelized and topped with a punchy herb sauce.",
    ingrediaint:
      "1 large cauliflower, 3 tbsp olive oil, 1 cup parsley, 3 cloves garlic, 2 tbsp red wine vinegar, 1/2 tsp chili flakes, salt",
    instructions: [
      "Slice the cauliflower into thick steaks and brush with oil and salt.",
      "Roast at 220C for 25 minutes, flipping halfway, until deeply golden.",
      "Chop the parsley and garlic and mix with vinegar, oil and chili flakes.",
      "Spoon the chimichurri over the steaks and serve warm.",
    ].join("\n"),
    coverImage: "cauliflower-steak.jpg",
    images: [],
    category: "Vegetarian",
    difficulty: "Medium",
    time: 40,
    rating: 4.5,
  },
  {
    title: "Lemon Olive Oil Cake",
    description: "Moist, bright and only lightly sweet. Perfect with coffee.",
    ingrediaint:
      "1 1/2 cups flour, 3/4 cup sugar, 3 eggs, 1/2 cup olive oil, 1/2 cup milk, 2 lemons, 1 tsp baking powder, pinch of salt",
    instructions: [
      "Heat the oven to 175C and grease a loaf pan.",
      "Whisk the eggs with the sugar, then add oil, milk, lemon zest and juice.",
      "Fold in the flour, baking powder and salt until just combined.",
      "Bake for 45 minutes until a skewer comes out clean and cool before slicing.",
    ].join("\n"),
    coverImage: "lemon-cake.jpg",
    images: [],
    category: "Desserts",
    difficulty: "Medium",
    time: 60,
    rating: 4.7,
  },
];

async function run() {
  await mongoose.connect(MONGO_URI);
  console.log("Connected to MongoDB");

  if (process.argv.includes("--reset")) {
    await Promise.all([Recipe.deleteMany({}), Category.deleteMany({})]);
    console.log("Old recipes and categories removed");
  }

  // 1) الفئات (upsert حتى ما تتكرر)
  const byName = {};
  for (const c of CATEGORIES) {
    const doc = await Category.findOneAndUpdate({ name: c.name }, c, {
      upsert: true,
      returnDocument: "after",
      setDefaultsOnInsert: true,
    });
    byName[c.name] = doc._id;
  }
  console.log(`${CATEGORIES.length} categories ready`);

  // 2) الوصفات (بنربط الفئة بالـ _id، وبنتخطى الوصفة الموجودة بنفس العنوان)
  let added = 0;
  for (const r of RECIPES) {
    const exists = await Recipe.findOne({ title: r.title });
    if (exists) continue;
    await Recipe.create({
      ...r,
      category: byName[r.category],
      favorate: false,
    });
    added++;
  }
  console.log(
    `${added} recipes added (${RECIPES.length - added} skipped as duplicates)`,
  );
}

run()
  .catch((err) => {
    console.error("Seed failed:", err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
