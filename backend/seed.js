// seed.js
// Loads sample student records from ../database/sample-data.json into MongoDB.
// Run with:  npm run seed
require("dotenv").config({ quiet: true });
const path = require("path");
const mongoose = require("mongoose");
const Student = require("./models/Student");
const samples = require(path.join(__dirname, "..", "database", "sample-data.json"));

(async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    let added = 0;
    for (const s of samples) {
      const exists = await Student.findOne({ email: s.email });
      if (!exists) {
        await Student.create(s);
        added++;
      }
    }
    console.log(`Seeding finished: ${added} new record(s) added, ${samples.length - added} already existed.`);
  } catch (err) {
    console.error("Seeding failed:", err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
})();
