# Database Schema – `student_records`

**Database:** MongoDB (local or MongoDB Atlas)
**Database name:** `student_records`
**Collection:** `students`
**Defined in:** `backend/models/Student.js` (Mongoose)

## `students` collection

| Field | Type | Required | Rules |
|---|---|---|---|
| `_id` | ObjectId | auto | Created by MongoDB, used as the record ID in API URLs |
| `name` | String | yes | 2–60 characters, letters / spaces / `'` / `.` / `-` |
| `email` | String | yes | Valid email, stored in lowercase, **unique** (no duplicates) |
| `course` | String | yes | One of: BCA, MCA, B.Tech, M.Tech, B.Sc, M.Sc, BBA, MBA, B.Com, Other |
| `year` | Number | yes | Whole number 1–5 |
| `phone` | String | no | Empty, or 10 digits starting with 6–9 |
| `createdAt` | Date | auto | Set when the record is created |
| `updatedAt` | Date | auto | Updated every time the record changes |

## Indexes

| Index | Purpose |
|---|---|
| `_id` (default) | Fast lookup by ID |
| `email` (unique) | Prevents duplicate students with the same email |

## Example document

```json
{
  "_id": "6754a1f2c3b9e8a1d2f3a4b5",
  "name": "Aarav Sharma",
  "email": "aarav.sharma@example.com",
  "course": "BCA",
  "year": 2,
  "phone": "9876543210",
  "createdAt": "2026-12-06T10:30:00.000Z",
  "updatedAt": "2026-12-06T10:30:00.000Z"
}
```

## Sample test records

`sample-data.json` in this folder holds 5 sample students.
Load them with:

```bash
cd backend
npm run seed
```

The seed script skips any email that already exists, so it is safe to run more than once.
