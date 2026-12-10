# Student Mark Management System

A full-stack **Student Mark Management System** for recording, updating, deleting, and analyzing student examination marks. It provides a clean Bootstrap 5 web interface backed by a REST API (`/api/v1/marks`) with automatic performance grading badges, input validation, and report filters.

## Features

- **Full CRUD Operations**: Add new student mark records, edit existing entries via modal form, and delete records with confirmation.
- **Automatic Grade Classification**: Displays status badges automatically based on marks:
  - **Distinction**: `75 – 100`
  - **Pass**: `40 – 74`
  - **Fail**: `0 – 39`
- **Input Validation**:
  - Positive integer validation for Student ID.
  - Alphabet-and-space validation for Student Name.
  - Dropdown subject selection (including support for `Java`, `OS`, `DBMS`, `Data Structures`, `Computer Networks`, `Python`, `Web Development`, `Software Engineering`, and `Mathematics`).
  - Marks range validation (`0–100`) and required Exam Date.
- **Reports & Filters**:
  - **By Marks**: Filter students scoring at or above a specified minimum mark threshold.
  - **By Subject**: Case-insensitive filtering by selected subject.
  - **Top Scorers**: Rank and return the top *N* highest-scoring records (1–100).

---

## Screenshots & Walkthrough

### 1. Main Dashboard
The main dashboard displays the header with the **+ Add Mark** action button, the **Reports & Filters** control card, and the **Student Marks** table. When no records have been added yet, an empty-state message is shown.

![Main Dashboard](student%20management%20system/studentmarkmanagement.png)

### 2. Add Student Mark
Clicking **+ Add Mark** opens the modal form where you enter the **Student ID**, **Student Name**, select the **Subject**, enter **Marks (0–100)**, and pick the **Exam Date**.

![Add Student Mark Modal](student%20management%20system/add.png)

### 3. Update Student Mark
Clicking **Edit** on any row loads that record into the modal for updating. After saving, the table refreshes with the updated values, recalculated grade badge, and a **"Saved successfully"** confirmation alert.

![Update Student Mark](student%20management%20system/update.png)

### 4. Delete Student Mark
Clicking **Delete** removes the selected record after confirmation and displays a **"Deleted successfully"** banner along with the refreshed marks table.

![Delete Student Mark](student%20management%20system/delete.png)

### 5. Filter by Minimum Marks
Entering a threshold in **Minimum Marks** (for example, `35`) and clicking **By Marks** filters the table to show only students whose marks are greater than or equal to that threshold.

![Filter by Minimum Marks](student%20management%20system/minmarks.png)

### 6. Filter by Subject
Selecting a subject and clicking **By Subject** performs a case-insensitive lookup and displays all student mark records matching that subject.

![Filter by Subject](student%20management%20system/subj.png)

### 7. Top Scorers Report
Entering a limit in **Top Scorers Limit** and clicking **Top** sorts all records in descending order of marks and displays the top performers.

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

## REST API

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/v1/marks` | List all marks |
| `GET` | `/api/v1/marks/{id}` | Get one record by ID |
| `POST` | `/api/v1/marks` | Create a new mark record |
| `PUT` | `/api/v1/marks/{id}` | Update an existing mark record |
| `DELETE` | `/api/v1/marks/{id}` | Delete a mark record |
| `GET` | `/api/v1/marks/reports/threshold?minMarks=40` | Marks greater than or equal to threshold (`0–100`) |
| `GET` | `/api/v1/marks/reports/subject?subject=Java` | Filter by subject (case-insensitive) |
| `GET` | `/api/v1/marks/reports/top?limit=5` | Top N marks sorted descending (`1–100`) |

### Sample `POST /api/v1/marks` Payload
```json
{
  "studentId": 101,
  "studentName": "Aravind",
  "subject": "Java",
  "marks": 88,
  "examDate": "2026-12-01"
}
```
