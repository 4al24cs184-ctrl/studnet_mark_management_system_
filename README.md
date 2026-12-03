# Student Mark Management System

A Spring Boot 3.2.3 + Java 17 + Spring Data JPA project with an HTML/Bootstrap/JavaScript frontend and an in-memory H2 database.

## Run in Eclipse / IntelliJ / VS Code
1. Extract the ZIP.
2. Import the folder as an existing Maven project.
3. Make sure JDK 17 and Maven are configured.
4. Run `StudentMarkManagementApplication.java`.
5. Open http://localhost:8080 in your browser.

H2 console: http://localhost:8080/h2-console  
JDBC URL: `jdbc:h2:mem:marksdb` | Username: `sa` | Password: (leave blank)

## REST API
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/v1/marks` | List all marks |
| GET | `/api/v1/marks/{id}` | Get one record |
| POST | `/api/v1/marks` | Create record |
| PUT | `/api/v1/marks/{id}` | Update record |
| DELETE | `/api/v1/marks/{id}` | Delete record |
| GET | `/api/v1/marks/reports/threshold?minMarks=40` | Marks greater than or equal to threshold |
| GET | `/api/v1/marks/reports/subject?subject=Java` | Filter by subject (case-insensitive) |
| GET | `/api/v1/marks/reports/top?limit=5` | Top N marks |

## Sample POST JSON
```json
{
  "studentId": 101,
  "studentName": "Aravind",
  "subject": "Java",
  "marks": 88,
  "examDate": "2026-12-01"
}
```


## 📸 Project Screenshots

### 1. Student Mark Management System
![Student Mark Management System](./student%20management%20system/studentmarkmanagement.webp)

### 2. Add Student Marks
![Add Student Marks](./student%20management%20system/add.webp)

### 3. Update Student Marks
![Update Student Marks](./student%20management%20system/update.webp)

### 4. Delete Student Marks
![Delete Student Marks](./student%20management%20system/delete.webp)

### 5. Minimum Marks Report
![Minimum Marks](./student%20management%20system/minmarks.webp)

### 6. Subject-wise Report
![Subject Report](./student%20management%20system/subj.webp)

### 7. Top Scorer Report
![Top Scorer](./student%20management%20system/topscore.webp)


