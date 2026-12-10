# Student Mark Management System

A full-stack **Student Mark Management System** designed to simplify the process of recording, managing, updating, deleting, and analyzing student examination marks. The application provides an easy-to-use interface for administrators to maintain student academic records and generate reports based on examination performance.

The project combines a responsive **HTML5, Bootstrap 5, and Vanilla JavaScript frontend** with a layered REST API backend. It supports CRUD operations, input validation, automatic grade classification, subject-wise filtering, minimum-mark filtering, and top-scorer reports.

---

## Deployment

The Student Mark Management System can be deployed locally or hosted on a cloud platform that supports Node.js applications.

### Deployment Steps

1. Clone the repository:

   ```bash
   git clone <your-github-repository-url>
   ```

2. Navigate to the project directory:

   ```bash
   cd student-mark-management-system
   ```

3. Install the required dependencies:

   ```bash
   npm install
   ```

4. Configure the required environment variables and database connection details.

5. Start the application:

   ```bash
   npm run dev
   ```

6. Open the application in your browser:

   ```text
   http://localhost:3000
   ```

### Production Deployment

The application can be deployed using platforms such as:

- Render
- Railway
- AWS
- Other Node.js-compatible hosting platforms

For production deployment, configure the production database, environment variables, and start command according to the selected hosting provider.

**Note:** The application must be connected to a properly configured database before deploying if persistent database storage is required.

---

## Architecture & Database Schema

The backend follows a modular 4-layer architecture to maintain separation of concerns, improve code readability, and make the application easier to maintain and extend.

### 1. Presentation Layer (REST API)

This layer handles incoming HTTP requests from the frontend and sends appropriate responses. It provides endpoints for adding, displaying, updating, deleting, and filtering student marks.

It uses standard HTTP status codes such as:

- `200 OK` – Request completed successfully.
- `201 Created` – New student record created.
- `204 No Content` – Record deleted successfully.
- `400 Bad Request` – Invalid input provided.
- `404 Not Found` – Requested student record does not exist.

### 2. Business Logic Layer (Service)

The service layer contains the application's main business rules. It validates student information, processes examination marks, calculates grades, and generates reports.

Validation includes:

- Student name must contain only alphabetic characters and spaces, with a maximum of 100 characters.
- Subject must not be empty and must not exceed 50 characters.
- Marks must be between 0 and 100.
- Exam date must follow the `YYYY-MM-DD` format.
- Top-scoring students are calculated based on descending marks.

### 3. Persistence Layer (Repository)

The repository layer communicates with the database and manages student mark records.

Its responsibilities include:

- Saving new student records.
- Retrieving all student records.
- Finding students using their unique ID.
- Updating existing records.
- Deleting records.
- Filtering records using minimum marks.
- Performing case-insensitive subject searches.
- Sorting student records according to examination marks.

### 4. Data Model (StudentMarks Schema)

The database stores student examination details in a structured table.

| Column | Type | Constraints |
|---|---|---|
| `StudentID` | `INT` | PRIMARY KEY, AUTO_INCREMENT |
| `StudentName` | `VARCHAR(100)` | NOT NULL |
| `Subject` | `VARCHAR(50)` | NOT NULL |
| `Marks` | `INT` | NOT NULL (0–100) |
| `ExamDate` | `DATE` | NOT NULL |

---

## Key Features

### 1. Multi-Section Navigation
The application provides three separate sections: **+ Add Mark**, **Student Marks**, and **Reports & Filters**. This makes navigation simple and allows users to perform different operations without unnecessary page navigation.

### 2. Add and Update Student Records
Users can add student examination details through a structured form. Existing records can also be modified using an edit modal that automatically displays the previously saved information.

### 3. Dropdown Subject Selection
A standardized dropdown is provided for selecting subjects, reducing spelling mistakes and maintaining consistency throughout the application.

Available subjects:

- Java
- OS
- DBMS
- Data Structures
- Computer Networks
- Python
- Web Development
- Software Engineering
- Mathematics

### 4. Automatic Grade Classification

The system automatically classifies students according to their examination marks.

| Marks Range | Grade Classification | Badge Colour |
|---|---|---|
| 75–100 | Distinction | Green |
| 40–74 | Pass | Blue |
| 0–39 | Fail | Red |

### 5. Student Marks Dashboard
Displays all student records in a responsive table, including Student ID, Name, Subject, Marks, Grade, and Exam Date. Users can perform edit and delete operations directly from the table.

### 6. Reports and Filters
The application provides different reporting options to analyze student performance.

- **Minimum Marks:** Displays students who scored equal to or above a specified threshold.
- **Subject Filter:** Displays students belonging to a selected subject.
- **Top Scorers:** Displays the highest-scoring students in descending order.

### 7. Pre-Loaded Sample Data
The application starts with six sample student records across OS, Java, DBMS, Data Structures, and Python. This allows users to explore the dashboard and report functionality immediately.

### 8. Input Validation and Error Handling
Both client-side and server-side validation are implemented to prevent incorrect data entry. Confirmation modals are used for deletion, helping prevent accidental removal of student records.

### 9. Responsive User Interface
Bootstrap 5 is used to create a clean and responsive interface that adapts to different screen sizes, including desktops, tablets, and mobile devices.

---

## Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Structures the application interface |
| CSS3 | Provides styling and layout |
| Bootstrap 5 | Responsive design and UI components |
| JavaScript | Frontend functionality and API communication |
| Node.js | Backend runtime environment |
| Express.js | REST API development |
| Database | Persistent storage of student records |
| Git & GitHub | Version control and project hosting |

---

## Screenshots & Detailed Walkthrough

The following screenshots demonstrate the major functionalities of the Student Mark Management System, from entering student details to generating examination reports.

### 1. Add Student Mark (`+ Add Mark` Section)

The Add Mark section is the default landing page of the application. It provides a user-friendly form for entering student examination information.

Users can enter the student's name, select a subject from the predefined dropdown, specify examination marks between 0 and 100, and choose the examination date.

The Student ID is automatically generated by the backend, ensuring that every student record has a unique identifier.

![Add Student Mark](student%20management%20system/add.png)

**Description:**
- Provides a separate form for entering student details.
- Restricts student names to alphabetic characters and spaces.
- Validates marks within the permitted range.
- Uses a predefined subject dropdown.
- Saves valid records through the REST API.

### 2. Student Marks Dashboard (`Student Marks` Section)

The Student Marks section displays all saved examination records in a structured and responsive Bootstrap table.

Each row contains the student's ID, name, subject, examination marks, grade classification, and examination date.

The dashboard also provides Edit and Delete buttons for managing individual student records.

![Student Marks Table](student%20management%20system/studentmarkmanagement.png)

**Description:**
- Displays all available student examination records.
- Shows automatically generated grade badges.
- Provides quick access to editing and deleting records.
- Refreshes the displayed information after successful operations.
- Makes student information easier to review and manage.

### 3. Update Student Mark (`PUT /api/v1/marks/{studentId}`)

The Update functionality allows users to modify previously entered examination details.

When the Edit button is selected, an edit modal opens with the existing student information automatically filled in. The Student ID remains read-only to maintain record identification.

After submitting valid changes, the backend updates the database and returns a success response.

![Update Student Mark](student%20management%20system/update.png)

**Description:**
- Opens a pre-filled edit form.
- Keeps the Student ID unchanged.
- Allows modification of student name, subject, marks, and exam date.
- Recalculates the grade classification when marks are changed.
- Displays an update confirmation message.

### 4. Delete Student Mark (`DELETE /api/v1/marks/{studentId}`)

The Delete functionality allows users to remove unwanted student examination records.

When the Delete button is clicked, a confirmation modal appears to verify the selected operation. Once confirmed, the frontend sends a DELETE request to the backend.

The corresponding record is removed from the database, and the updated student list is displayed.

![Delete Student Mark](student%20management%20system/delete.png)

**Description:**
- Provides a confirmation modal before deletion.
- Identifies the selected student using Student ID.
- Sends a DELETE request to the REST API.
- Handles the `204 No Content` response.
- Refreshes the dashboard after successful deletion.

### 5. Filter by Minimum Marks (`GET /api/v1/marks/reports/threshold`)

The Minimum Marks report helps users identify students who have achieved a particular examination score or higher.

For example, entering `35` displays all students whose marks are greater than or equal to 35.

The application sends the selected threshold to the backend and displays the matching records in the report results table.

![Filter by Minimum Marks](student%20management%20system/minmarks.png)

**Description:**
- Accepts a minimum marks value.
- Retrieves students meeting the selected threshold.
- Uses the threshold report API.
- Displays matching examination records.
- Helps identify students based on performance criteria.

### 6. Filter by Subject (`GET /api/v1/marks/reports/subject`)

The Subject Filter allows users to view examination records belonging to a particular subject.

Users can select a subject from the dropdown and click the By Subject button. The application retrieves all matching records using a case-insensitive subject search.

![Filter by Subject](student%20management%20system/subj.png)

**Description:**
- Provides a predefined subject selection dropdown.
- Retrieves records for the selected subject.
- Supports case-insensitive subject matching.
- Displays filtered records in the report results table.
- Makes subject-wise performance analysis easier.

### 7. Top Scorers Report (`GET /api/v1/marks/reports/top`)

The Top Scorers report identifies students with the highest examination marks.

Users can enter the required number of top performers, with a default limit of 5 and an allowed range of 1–100.

The backend sorts examination records in descending order and returns the highest-scoring students.

![Top Scorers Report](student%20management%20system/topscore.png)

**Description:**
- Accepts the number of top students to display.
- Uses descending marks-based sorting.
- Displays the highest-scoring students first.
- Helps identify academic performers.
- Supports flexible report generation.

---

## Getting Started

### Prerequisites

Make sure the following software is installed:

- Node.js 22 or later.
- npm (Node Package Manager).
- A supported database, if database persistence is configured.
- Visual Studio Code or another code editor.
- A modern web browser.

### Run Locally

**Step 1: Clone the repository**

```bash
git clone <your-github-repository-url>
```

**Step 2: Navigate to the project folder**

```bash
cd student-mark-management-system
```

**Step 3: Install dependencies**

```bash
npm install
```

**Step 4: Start the development server**

```bash
npm run dev
```

**Step 5: Open the application**

Visit the following address in your browser:

```text
http://localhost:3000
```

---

## REST API Specification

The application uses RESTful endpoints to perform CRUD operations and generate student performance reports.

| Operation | Method | Endpoint | Status |
|---|---|---|---|
| MarkAdd | POST | `/api/v1/marks` | 201 |
| MarkDisplay | GET | `/api/v1/marks` | 200 |
| MarkGetById | GET | `/api/v1/marks/{studentId}` | 200 |
| MarkUpdate | PUT | `/api/v1/marks/{studentId}` | 200 |
| MarkDelete | DELETE | `/api/v1/marks/{studentId}` | 204 |
| Rep: Threshold | GET | `/api/v1/marks/reports/threshold` | 200 |
| Rep: Subject | GET | `/api/v1/marks/reports/subject` | 200 |
| Rep: TopScorers | GET | `/api/v1/marks/reports/top` | 200 |

### Sample POST `/api/v1/marks` Payload

```json
{
  "studentName": "Aravind",
  "subject": "Java",
  "marks": 88,
  "examDate": "2026-12-01"
}
```

---

## Future Enhancements

The project can be extended with additional functionalities to improve usability and academic analysis.

- User authentication and administrator login.
- Export student reports to PDF and Excel.
- Graphical representation of student performance.
- Search students by name or ID.
- Pagination for large student datasets.
- Subject-wise and semester-wise performance analytics.
- Cloud database integration.
- Email notifications for examination results.

---

## Conclusion

The Student Mark Management System provides a simple and efficient solution for maintaining student examination records. It reduces manual work by automating record management, grade classification, and report generation.

The combination of a responsive frontend, REST API architecture, validation mechanisms, and database operations makes the application useful for understanding full-stack web development concepts.

This project demonstrates practical knowledge of frontend development, backend programming, RESTful services, database management, CRUD operations, and software application deployment.
