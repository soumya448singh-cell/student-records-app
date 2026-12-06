// middleware/validateStudent.js
// Server-side validation. It runs on every create/update request,
// so the API is safe even if someone skips the browser form (e.g. using Postman).
const mongoose = require("mongoose");
const { COURSES } = require("../models/Student");

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const NAME_PATTERN = /^[A-Za-z][A-Za-z\s'.-]*$/;
const PHONE_PATTERN = /^[6-9]\d{9}$/;
const ALLOWED_FIELDS = ["name", "email", "course", "year", "phone"];

function validateStudent(req, res, next) {
  const body = req.body;

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return res.status(400).json({ success: false, message: "Request body must be a JSON object." });
  }

  const errors = {};

  // Reject unknown fields (stops people sending things like {"$where": ...} or "_id").
  const unknown = Object.keys(body).filter((k) => !ALLOWED_FIELDS.includes(k));
  if (unknown.length) errors.unknown = `Unknown field(s): ${unknown.join(", ")}`;

  // Every value must be a plain string or number. Objects are rejected (query-injection protection).
  for (const key of ALLOWED_FIELDS) {
    if (body[key] !== undefined && typeof body[key] === "object") {
      errors[key] = `${key} must be a simple value.`;
    }
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const course = typeof body.course === "string" ? body.course.trim() : "";
  const year = Number(body.year);
  const phone = typeof body.phone === "string" ? body.phone.trim() : "";

  if (!errors.name) {
    if (!name) errors.name = "Name is required.";
    else if (name.length < 2 || name.length > 60) errors.name = "Name must be 2 to 60 characters.";
    else if (!NAME_PATTERN.test(name)) errors.name = "Name can only contain letters, spaces, apostrophes, dots and hyphens.";
  }

  if (!errors.email) {
    if (!email) errors.email = "Email is required.";
    else if (!EMAIL_PATTERN.test(email)) errors.email = "Email is not valid.";
  }

  if (!errors.course) {
    if (!course) errors.course = "Course is required.";
    else if (!COURSES.includes(course)) errors.course = `Course must be one of: ${COURSES.join(", ")}.`;
  }

  if (!errors.year) {
    if (body.year === undefined || body.year === "") errors.year = "Year is required.";
    else if (!Number.isInteger(year) || year < 1 || year > 5) errors.year = "Year must be a whole number from 1 to 5.";
  }

  if (!errors.phone && phone && !PHONE_PATTERN.test(phone)) {
    errors.phone = "Phone must be a 10-digit mobile number starting with 6-9.";
  }

  if (Object.keys(errors).length) {
    return res.status(400).json({ success: false, message: "Validation failed.", errors });
  }

  // Pass only clean, trimmed values on to the route.
  req.cleanBody = { name, email: email.toLowerCase(), course, year, phone };
  next();
}

function validateId(req, res, next) {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ success: false, message: "Invalid student ID format." });
  }
  next();
}

module.exports = { validateStudent, validateId };
