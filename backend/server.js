// server.js
// Entry point: loads environment variables, connects to MongoDB, then starts the server.
require("dotenv").config({ quiet: true });
const mongoose = require("mongoose");
const app = require("./app");

const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error("MONGODB_URI is missing. Copy .env.example to .env and fill it in.");
  process.exit(1);
}

// Ignore query fields that are not in the schema.
// (NoSQL-injection protection is done in middleware/validateStudent.js, which only
// accepts plain strings/numbers, and in routes/students.js, which escapes search text.)
mongoose.set("strictQuery", true);

mongoose
  .connect(MONGODB_URI)
  .then(() => {
    console.log("Connected to MongoDB");
    app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error("Could not connect to MongoDB:", err.message);
    process.exit(1);
  });
