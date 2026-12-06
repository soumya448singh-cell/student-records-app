// app.js – Frontend logic for the Student Records app.
// Talks to the backend REST API with fetch(). All user data is inserted with
// textContent (never innerHTML) so names like <script> are shown as plain text.
(function () {
  "use strict";

  const API = "/api/students";

  const form = document.getElementById("student-form");
  const idInput = document.getElementById("student-id");
  const submitBtn = document.getElementById("submit-btn");
  const cancelBtn = document.getElementById("cancel-btn");
  const formTitle = document.getElementById("form-title");
  const rows = document.getElementById("student-rows");
  const emptyState = document.getElementById("empty-state");
  const countEl = document.getElementById("count");
  const searchInput = document.getElementById("search");
  const toast = document.getElementById("toast");
  const dialog = document.getElementById("confirm-dialog");
  const FIELDS = ["name", "email", "course", "year", "phone"];
  const field = (id) => document.getElementById(id);

  /* ---------- Helpers ---------- */

  function showToast(message, type) {
    toast.textContent = message;
    toast.className = "toast show " + (type || "success");
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => (toast.className = "toast"), 3500);
  }

  async function request(url, options) {
    let res;
    try {
      res = await fetch(url, Object.assign({ headers: { "Content-Type": "application/json" } }, options));
    } catch (e) {
      throw { message: "Cannot reach the server. Check that the backend is running." };
    }
    let body = {};
    try { body = await res.json(); } catch (e) { /* non-JSON response */ }
    if (!res.ok || body.success === false) {
      throw { status: res.status, message: body.message || "Request failed (" + res.status + ").", errors: body.errors };
    }
    return body;
  }

  function setFieldError(field, message) {
    const input = document.getElementById(field);
    const errorEl = document.getElementById(field + "-error");
    if (!input || !errorEl) return;
    errorEl.textContent = message || "";
    if (message) input.setAttribute("aria-invalid", "true");
    else input.removeAttribute("aria-invalid");
  }

  function clearErrors() {
    FIELDS.forEach((f) => setFieldError(f, ""));
  }

  // Browser-side checks give quick feedback. The server checks everything again.
  function validate(data) {
    const errors = {};
    if (!data.name) errors.name = "Name is required.";
    else if (data.name.length < 2) errors.name = "Name must be at least 2 characters.";
    else if (!/^[A-Za-z][A-Za-z\s'.-]*$/.test(data.name)) errors.name = "Name can only contain letters, spaces, apostrophes, dots and hyphens.";
    if (!data.email) errors.email = "Email is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email)) errors.email = "Enter a valid email address.";
    if (!data.course) errors.course = "Please choose a course.";
    if (!data.year) errors.year = "Please choose a year.";
    if (data.phone && !/^[6-9]\d{9}$/.test(data.phone)) errors.phone = "Phone must be 10 digits starting with 6-9.";
    return errors;
  }

  function readForm() {
    return {
      name: field("name").value.trim(),
      email: field("email").value.trim(),
      course: field("course").value,
      year: field("year").value ? Number(field("year").value) : "",
      phone: field("phone").value.trim()
    };
  }

  /* ---------- READ ---------- */

  function cell(text) {
    const td = document.createElement("td");
    td.textContent = text;
    return td;
  }

  function renderStudents(students) {
    rows.replaceChildren();
    countEl.textContent = "(" + students.length + ")";
    emptyState.hidden = students.length > 0;

    students.forEach((s) => {
      const tr = document.createElement("tr");
      const nameTd = cell(s.name); nameTd.dataset.label = "Name";
      const emailTd = cell(s.email); emailTd.dataset.label = "Email";
      const courseTd = cell(s.course); courseTd.dataset.label = "Course";
      const yearTd = cell(String(s.year)); yearTd.dataset.label = "Year";
      const phoneTd = cell(s.phone || "—"); phoneTd.dataset.label = "Phone";

      const actions = document.createElement("td");
      actions.dataset.label = "Actions";
      actions.className = "row-actions";

      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "btn btn-small";
      editBtn.textContent = "Edit";
      editBtn.setAttribute("aria-label", "Edit " + s.name);
      editBtn.addEventListener("click", () => startEdit(s._id));

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "btn btn-small btn-danger-outline";
      delBtn.textContent = "Delete";
      delBtn.setAttribute("aria-label", "Delete " + s.name);
      delBtn.addEventListener("click", () => confirmDelete(s));

      actions.append(editBtn, delBtn);
      tr.append(nameTd, emailTd, courseTd, yearTd, phoneTd, actions);
      rows.appendChild(tr);
    });
  }

  async function loadStudents() {
    const q = searchInput.value.trim();
    try {
      const body = await request(API + (q ? "?search=" + encodeURIComponent(q) : ""));
      renderStudents(body.data);
    } catch (err) {
      showToast(err.message, "error");
    }
  }

  /* ---------- CREATE & UPDATE ---------- */

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearErrors();
    const data = readForm();
    const errors = validate(data);
    if (Object.keys(errors).length) {
      Object.entries(errors).forEach(([f, m]) => setFieldError(f, m));
      document.getElementById(Object.keys(errors)[0]).focus();
      showToast("Please fix the highlighted fields.", "error");
      return;
    }

    const id = idInput.value;
    submitBtn.disabled = true;
    try {
      const body = await request(id ? API + "/" + id : API, {
        method: id ? "PUT" : "POST",
        body: JSON.stringify(data)
      });
      showToast(body.message, "success");
      resetForm();
      loadStudents();
    } catch (err) {
      if (err.errors) Object.entries(err.errors).forEach(([f, m]) => setFieldError(f, m));
      showToast(err.message, "error");
    } finally {
      submitBtn.disabled = false;
    }
  });

  async function startEdit(id) {
    try {
      const { data } = await request(API + "/" + id);
      clearErrors();
      idInput.value = data._id;
      FIELDS.forEach((f) => (field(f).value = data[f] == null ? "" : String(data[f])));
      formTitle.textContent = "Edit student";
      submitBtn.textContent = "Save changes";
      cancelBtn.hidden = false;
      field("name").focus();
      form.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (err) {
      showToast(err.message, "error");
      loadStudents(); // record may have been deleted elsewhere
    }
  }

  function resetForm() {
    form.reset();
    idInput.value = "";
    clearErrors();
    formTitle.textContent = "Add a student";
    submitBtn.textContent = "Add student";
    cancelBtn.hidden = true;
  }

  cancelBtn.addEventListener("click", resetForm);

  /* ---------- DELETE ---------- */

  let pendingDelete = null;

  function confirmDelete(student) {
    pendingDelete = student;
    document.getElementById("confirm-text").textContent =
      "This will permanently remove " + student.name + " (" + student.email + ").";
    dialog.showModal();
    document.getElementById("confirm-no").focus();
  }

  document.getElementById("confirm-no").addEventListener("click", () => dialog.close());

  document.getElementById("confirm-yes").addEventListener("click", async () => {
    dialog.close();
    if (!pendingDelete) return;
    try {
      const body = await request(API + "/" + pendingDelete._id, { method: "DELETE" });
      showToast(body.message, "success");
      if (idInput.value === pendingDelete._id) resetForm();
    } catch (err) {
      showToast(err.message, "error");
    }
    pendingDelete = null;
    loadStudents();
  });

  /* ---------- Search (debounced) ---------- */

  let searchTimer;
  searchInput.addEventListener("input", () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(loadStudents, 300);
  });

  loadStudents();
})();
