// models/Student.js
// Mongoose schema for the "students" collection in MongoDB.
const mongoose = require("mongoose");

const COURSES = ["BCA", "MCA", "B.Tech", "M.Tech", "B.Sc", "M.Sc", "BBA", "MBA", "B.Com", "Other"];

const studentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters"],
      maxlength: [60, "Name must be 60 characters or fewer"]
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      trim: true,
      lowercase: true,
      unique: true, // a unique index stops duplicate emails at the database level
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, "Email is not valid"]
    },
    course: {
      type: String,
      required: [true, "Course is required"],
      enum: { values: COURSES, message: "Course is not in the allowed list" }
    },
    year: {
      type: Number,
      required: [true, "Year is required"],
      min: [1, "Year must be between 1 and 5"],
      max: [5, "Year must be between 1 and 5"]
    },
    phone: {
      type: String,
      trim: true,
      default: "",
      match: [/^$|^[6-9]\d{9}$/, "Phone must be a 10-digit Indian mobile number"]
    }
  },
  { timestamps: true } // adds createdAt and updatedAt automatically
);

module.exports = mongoose.model("Student", studentSchema);
module.exports.COURSES = COURSES;
