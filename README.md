# Student Mark Management System

A full-stack **Student Mark Management System** for recording, updating, deleting, and analyzing student examination marks. It pairs a modular **HTML5 + Bootstrap 5 + Vanilla JavaScript** frontend (organized into separate **+ Add Mark**, **Student Marks**, and **Reports & Filters** sections) with a layered REST API (`/api/v1/marks`), input validation, automatic grade classification badges, and pre-loaded sample records.

---

## Architecture & Database Schema

The backend follows a 4-layer architecture:
1. **Presentation Layer (REST API)**: Express endpoints returning standard HTTP status codes (`200 OK`, `201 Created`, `204 No Content`, `400 Bad Request`, `404 Not Found`).
2. **Business Logic Layer (Service)**: Validates `StudentName` (alphabet letters/spaces, max 100 chars), `Subject` (non-blank, max 50 chars), `Marks` (`0–100`), `ExamDate` (`YYYY-MM-DD`), and computes top-*N* rankings.
3. **Persistence Layer (Repository)**: Handles CRUD, threshold queries, case-insensitive subject lookups, and descending score sorting.
4. **Data Model (`StudentMarks` Schema)**:

| Column | Type | Constraints |
|---|---|---|
| `StudentID` | `INT` | `PRIMARY KEY`, `AUTO_INCREMENT` |
| `StudentName` | `VARCHAR(100)` | `NOT NULL` |
| `Subject` | `VARCHAR(50)` | `NOT NULL` |
| `Marks` | `INT` | `NOT NULL` (`0–100`) |
| `ExamDate` | `DATE` | `NOT NULL` |

---

## Key Features

- **Multi-Section Navigation**: Cleanly separated views in the header navigation bar with **+ Add Mark** as the default landing section, followed by **Student Marks** and **Reports & Filters**.
- **Dropdown Subject Selection**: Standardized subject dropdown (`Java`, `OS`, `DBMS`, `Data Structures`, `Computer Networks`, `Python`, `Web Development`, `Software Engineering`, `Mathematics`) in both the Add/Edit forms and Report Filter.
- **Automatic Grade Badges**:
  - **Distinction**: `75 – 100` (Green)
  - **Pass**: `40 – 74` (Blue)
  - **Fail**: `0 – 39` (Red)
- **Pre-Loaded Sample Data**: Starts with 6 sample records across `OS`, `Java`, `DBMS`, `Data Structures`, and `Python` so table views and report queries work immediately on startup.
- **Safe Client & Server Validation**: Enforces field constraints on both client and server and handles `204 No Content` deletes cleanly via a Bootstrap confirmation modal.

---

## Screenshots & Detailed Walkthrough

### 1. Add Student Mark (`+ Add Mark` Section)
The **+ Add Mark** section opens first by default, giving a dedicated form for entering a student's name (letters and spaces only), choosing a subject from the dropdown list, specifying marks between `0` and `100`, and selecting the exam date. `StudentID` is automatically assigned by the backend (`201 Created`).

![Add Student Mark](student%20management%20system/add.png)

### 2. Student Marks Dashboard (`Student Marks` Section)
Switching to the **Student Marks** tab displays all persisted student records in a responsive Bootstrap table showing `Student ID`, `Name`, `Subject`, `Marks` (with `Distinction` / `Pass` / `Fail` badges), `Exam Date`, and row-level **Edit** and **Delete** actions.

![Student Marks Table](student%20management%20system/studentmarkmanagement.png)

### 3. Update Student Mark (`PUT /api/v1/marks/{studentId}`)
Clicking **Edit** on any record opens the Edit modal pre-filled with that student's current details and read-only `StudentID`. Submitting valid changes updates the record (`200 OK`), recalculates the grade badge if marks changed, and refreshes the table with a **"Updated successfully"** confirmation alert.

![Update Student Mark](student%20management%20system/update.png)

### 4. Delete Student Mark (`DELETE /api/v1/marks/{studentId}`)
Clicking **Delete** opens a confirmation modal for the selected `StudentID`. Confirming sends a `DELETE` request returning `204 No Content`, removes the entry from the list, and displays a **"Deleted successfully"** banner.

![Delete Student Mark](student%20management%20system/delete.png)

### 5. Filter by Minimum Marks (`GET /api/v1/marks/reports/threshold`)
In the **Reports & Filters** section, entering a minimum mark threshold (for example, `35`) and clicking **By Marks** queries `/api/v1/marks/reports/threshold?minMarks=35` and renders all students scoring at or above that threshold.

![Filter by Minimum Marks](student%20management%20system/minmarks.png)

### 6. Filter by Subject (`GET /api/v1/marks/reports/subject`)
Selecting a subject from the filter dropdown and clicking **By Subject** queries `/api/v1/marks/reports/subject?subject=...` (case-insensitive match) and displays all records for that subject in the Report Results table.

![Filter by Subject](student%20management%20system/subj.png)

### 7. Top Scorers Report (`GET /api/v1/marks/reports/top`)
Entering a limit (1–100, default `5`) in **Top Scorers Limit** and clicking **Top** queries `/api/v1/marks/reports/top?limit=...`, sorting records from highest to lowest marks and displaying the top performers.

![Top Scorers Report](student%20management%20system/topscore.png)

---

## Getting Started

### Prerequisites
- Node.js 22+ and npm

### Run Locally
1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the server:
   ```bash
   npm run dev
   ```
3. Open `http://localhost:3000` in your browser.

---

## REST API Specification

| Operation | Method | Endpoint | Input | Output Body | Status |
|---|---|---|---|---|---|
| `MarkAdd` | `POST` | `/api/v1/marks` | `StudentMarkDTO` | `StudentMarkDTO` | `201` |
| `MarkDisplay` | `GET` | `/api/v1/marks` | None | `List<StudentMarkDTO>` | `200` |
| `MarkGetById` | `GET` | `/api/v1/marks/{studentId}` | Path: `studentId` | `StudentMarkDTO` | `200` |
| `MarkUpdate` | `PUT` | `/api/v1/marks/{studentId}` | Path: `studentId`, Body: `StudentMarkDTO` | `StudentMarkDTO` | `200` |
| `MarkDelete` | `DELETE` | `/api/v1/marks/{studentId}` | Path: `studentId` | Void | `204` |
| `Rep: Threshold` | `GET` | `/api/v1/marks/reports/threshold` | Query: `minMarks` | `List<StudentMarkDTO>` | `200` |
| `Rep: Subject` | `GET` | `/api/v1/marks/reports/subject` | Query: `subject` | `List<StudentMarkDTO>` | `200` |
| `Rep: TopScorers` | `GET` | `/api/v1/marks/reports/top` | Query: `limit` | `List<StudentMarkDTO>` | `200` |

### Sample `POST /api/v1/marks` Payload
```json
{
  "studentName": "Aravind",
  "subject": "Java",
  "marks": 88,
  "examDate": "2026-12-01"
}
```
