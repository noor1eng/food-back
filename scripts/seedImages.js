// scripts/seedImages.js
// بينزّل صور للوصفات ويحطها بمجلد الصور اللي بيخدمه السيرفر بنفس الأسماء المكتوبة بالـ seed.
// تشغيل:  node scripts/seedImages.js                (المجلد الافتراضي: ../images)
//         node scripts/seedImages.js ./public/images (أو أي مجلد تاني)
// بيحتاج Node 18 أو أحدث (fetch جاهز) واتصال إنترنت.
const fs = require("fs");
const path = require("path");

const DIR = path.resolve(
  process.argv[2] || path.join(__dirname, "..", "images"),
);
const U = (id, extra = "") =>
  `https://images.unsplash.com/${id}?q=80&w=900&auto=format&fit=crop${extra}`;

// الاسم بالـ seed  ->  رابط الصورة
const FILES = {
  "creamy-pasta.jpg": U("photo-1621996346565-e3dbc353d2e5"),
  "creamy-pasta-2.jpg": U("photo-1621996346565-e3dbc353d2e5", "&h=700"),
  "creamy-pasta-3.jpg": U("photo-1621996346565-e3dbc353d2e5", "&h=800"),
  "avocado-salad.jpg": U("photo-1540420773420-3366772f4999"),
  "grilled-salmon.jpg": U("photo-1467003909585-2f8a72700288"),
  "grilled-salmon-2.jpg": U("photo-1467003909585-2f8a72700288", "&h=700"),
  "pancakes.jpg": U("photo-1567620905732-2d1ec7ab7445"),
  "kimchi.jpg": U("photo-1583224964978-2257b960c3d6"),
  "kimchi-2.jpg": U("photo-1583224964978-2257b960c3d6", "&h=700"),
  "kimchi-3.jpg": U("photo-1583224964978-2257b960c3d6", "&h=800"),
  "shrimp-noodles.jpg": U("photo-1585032226651-759b368d7246"),
  "cauliflower-steak.jpg": U("photo-1540420773420-4d0c2a6e6dc8"),
  // ما عندي رابط مؤكد لكعكة الليمون: إذا فشل التنزيل بنحط نسخة من صورة تانية مؤقتاً
  "lemon-cake.jpg": U("photo-1567620905732-2d1ec7ab7445", "&h=720"),
};

// إذا فشل تنزيل صورة، بننسخ هالصورة بداله
const FALLBACK = "creamy-pasta.jpg";

async function download(name, url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(path.join(DIR, name), buf);
}

async function run() {
  fs.mkdirSync(DIR, { recursive: true });
  console.log("Saving into:", DIR);
  const failed = [];

  for (const [name, url] of Object.entries(FILES)) {
    try {
      await download(name, url);
      console.log("ok      ", name);
    } catch (err) {
      console.log("FAILED  ", name, "-", err.message);
      failed.push(name);
    }
  }

  // نسخ احتياطية للي فشلت
  const fb = path.join(DIR, FALLBACK);
  if (failed.length && fs.existsSync(fb)) {
    for (const name of failed) fs.copyFileSync(fb, path.join(DIR, name));
    console.log(
      `\n${failed.length} image(s) replaced by a copy of ${FALLBACK}; swap them for real photos later.`,
    );
  }
}

run();
