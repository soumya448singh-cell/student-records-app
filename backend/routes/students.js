// routes/students.js
// REST API for student records: Create, Read, Update, Delete.
const express = require("express");
const Student = require("../models/Student");
const { validateStudent, validateId } = require("../middleware/validateStudent");

const router = express.Router();

// Escape regex special characters so search text is treated literally.
function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// READ all – GET /api/students?search=text
router.get("/", async (req, res, next) => {
  try {
    const filter = {};
    const search = typeof req.query.search === "string" ? req.query.search.trim().slice(0, 60) : "";
    if (search) {
      const pattern = new RegExp(escapeRegex(search), "i");
      filter.$or = [{ name: pattern }, { email: pattern }, { course: pattern }];
    }
    const students = await Student.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, count: students.length, data: students });
  } catch (err) {
    next(err);
  }
});

// READ one – GET /api/students/:id
router.get("/:id", validateId, async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ success: false, message: "Student not found." });
    res.json({ success: true, data: student });
  } catch (err) {
    next(err);
  }
});

// CREATE – POST /api/students
router.post("/", validateStudent, async (req, res, next) => {
  try {
    const student = await Student.create(req.cleanBody);
    res.status(201).json({ success: true, message: "Student added successfully.", data: student });
  } catch (err) {
    next(err);
  }
});

// UPDATE – PUT /api/students/:id
router.put("/:id", validateId, validateStudent, async (req, res, next) => {
  try {
    const student = await Student.findByIdAndUpdate(req.params.id, req.cleanBody, {
      returnDocument: "after",
      runValidators: true
    });
    if (!student) return res.status(404).json({ success: false, message: "Student not found." });
    res.json({ success: true, message: "Student updated successfully.", data: student });
  } catch (err) {
    next(err);
  }
});

// DELETE – DELETE /api/students/:id
router.delete("/:id", validateId, async (req, res, next) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);
    if (!student) return res.status(404).json({ success: false, message: "Student not found." });
    res.json({ success: true, message: "Student deleted successfully." });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
