# Student Records – Full-Stack CRUD Web Application

**Author:** Soumya Singh
**Project type:** Major Project (Internship)
**GitHub:** `https://github.com/<your-github-username>/student-records-app`
**Live app:** `https://<your-app-name>.onrender.com` *(or "runs locally – see Deployment" if not deployed)*

## Objective

A web application to **Create, Read, Update and Delete (CRUD)** student records.
Users can add a student, see every student in a searchable list, edit details and delete records.
The data is stored permanently in a **MongoDB** database, so it is still there after the browser is refreshed or the server restarts.

## Technology stack

| Layer | Technology | Why |
|---|---|---|
| Frontend | HTML5, CSS3, JavaScript (Fetch API) | Simple, no build step, works in every browser |
| Backend | Node.js + Express 5 | Lightweight REST API in JavaScript |
| Database | MongoDB + Mongoose 9 | Flexible documents, schema validation, free cloud hosting (Atlas) |
| Security | helmet, express-rate-limit, server-side validation | Secure headers, rate limiting, input checks |
| Testing | Postman, Chrome DevTools | API and UI testing |
| Hosting | Render (app) + MongoDB Atlas (database) | Free tiers available |

## Folder structure

```
student-records-app/
├── frontend/                # What the user sees (served by Express)
│   ├── index.html
│   ├── style.css
│   └── app.js               # Calls the API with fetch()
├── backend/                 # Node.js + Express server
│   ├── server.js            # Entry point: connects to MongoDB, starts server
│   ├── app.js               # Express app: security, routes, error handling
│   ├── routes/students.js   # CRUD API endpoints
│   ├── models/Student.js    # Mongoose schema
│   ├── middleware/validateStudent.js  # Server-side validation
│   ├── seed.js              # Loads sample data
│   ├── .env.example         # Template for environment variables
│   └── package.json
├── database/
│   ├── schema.md            # Collection structure
│   └── sample-data.json     # Sample test records
├── docs/
│   └── postman-collection.json  # Ready-made API tests for Postman
├── .gitignore               # Keeps .env and node_modules out of GitHub
└── README.md
```

## Installation (run on your computer)

### 1. Install the tools
- **Node.js** 18 or newer: <https://nodejs.org> (LTS version)
- **MongoDB**, either option works:
  - **Option A (easiest):** a free **MongoDB Atlas** cloud database: <https://www.mongodb.com/atlas>
  - **Option B:** **MongoDB Community Server** installed locally: <https://www.mongodb.com/try/download/community>

### 2. Download the project
```bash
git clone https://github.com/<your-github-username>/student-records-app.git
cd student-records-app/backend
npm install
```

### 3. Environment configuration
Copy the example file and edit it:
```bash
# Windows (Command Prompt)
copy .env.example .env
# macOS / Linux
cp .env.example .env
```

| Variable | Example | Meaning |
|---|---|---|
| `PORT` | `5000` | Port the server runs on |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/student_records` | Database connection string (local or Atlas) |
| `CORS_ORIGIN` | *(empty)* | Other websites allowed to call the API. Leave empty for the normal setup |

> ⚠️ `.env` contains your database password. It is listed in `.gitignore` and must **never** be uploaded to GitHub.

### 4. Database setup
The `students` collection is created automatically the first time a record is saved.
To add 5 sample records:
```bash
npm run seed
```
See [`database/schema.md`](database/schema.md) for the full structure.

### 5. Start the app
```bash
npm start          # or: npm run dev  (auto-restarts on code changes)
```
Open **http://localhost:5000** in your browser.

## API endpoints

Base URL: `http://localhost:5000` (or your live URL)

| Method | Endpoint | Description | Success | Errors |
|---|---|---|---|---|
| GET | `/api/health` | Server and database status | 200 | |
| GET | `/api/students` | List all students (newest first) | 200 | |
| GET | `/api/students?search=text` | Search by name, email or course | 200 | |
| GET | `/api/students/:id` | Get one student | 200 | 400 bad ID, 404 not found |
| POST | `/api/students` | Create a student | 201 | 400 validation, 409 duplicate email |
| PUT | `/api/students/:id` | Update a student | 200 | 400, 404, 409 |
| DELETE | `/api/students/:id` | Delete a student | 200 | 400, 404 |

**Example request (POST /api/students):**
```json
{ "name": "Priya Nair", "email": "priya.nair@example.com", "course": "BCA", "year": 1, "phone": "9988776655" }
```

**Example error response (400):**
```json
{ "success": false, "message": "Validation failed.", "errors": { "email": "Email is not valid." } }
```

**Testing with Postman:** open Postman, choose **Import**, and select `docs/postman-collection.json`. It contains every endpoint plus error-case tests.

## Validation rules (checked on the server and in the browser)

- **Name:** required, 2–60 characters, letters / spaces / `'` / `.` / `-`
- **Email:** required, valid format, unique
- **Course:** required, from the fixed list
- **Year:** required, whole number 1–5
- **Phone:** optional, 10 digits starting with 6–9
- Unknown fields and object values (such as `{"$gt": ""}`) are rejected

## Security measures

| Risk (OWASP Top 10) | Protection in this project |
|---|---|
| Injection (NoSQL) | Only plain strings and numbers accepted; unknown fields rejected; search text is regex-escaped; Mongoose builds safe queries |
| Cross-site scripting (XSS) | The frontend uses `textContent` (never `innerHTML`) for user data; a Content-Security-Policy header blocks inline and foreign scripts |
| Validation only in the browser | All rules are enforced again on the server (`validateStudent.js`) |
| Secrets in source code | Credentials live in `.env`, which `.gitignore` excludes; `.env.example` has no real values |
| Too many requests / large payloads | Rate limit of 300 requests per 15 minutes per IP; JSON body limited to 10 KB |
| Information leakage | Central error handler returns friendly messages without stack traces |
| Database access | Atlas database user limited to read/write on `student_records` only |

## Deployment (Render + MongoDB Atlas)

1. **MongoDB Atlas:** create a free M0 cluster. Then:
   - Under **Database Access**, add a user with the **readWrite** role on the `student_records` database only.
   - Under **Network Access**, add `0.0.0.0/0`. Render's free plan has no fixed IP, so this is needed. The user/password still protects the database.
   - Copy the connection string (`mongodb+srv://...`) and add `/student_records` before the `?`.
2. **Render:** create a **New → Web Service** and connect the GitHub repository. Then set:
   - **Root Directory:** `backend`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Environment Variables:** `MONGODB_URI` = your Atlas connection string
3. Open the Render URL and visit `/api/health`. It should show `"database": "connected"`.
4. Test add, edit, delete and refresh on the live site.

The frontend is served by the same Express server, so there is only **one** URL and no CORS setup is needed.

## Known limitations

- There is no login: anyone who can open the app can edit the records.
- Render's free plan "sleeps" after inactivity, so the first request can take around 30–60 seconds.
- There is no pagination, which is fine for hundreds of records but not for thousands.
- Atlas network access is open to all IPs because Render's free plan has no static IP.
