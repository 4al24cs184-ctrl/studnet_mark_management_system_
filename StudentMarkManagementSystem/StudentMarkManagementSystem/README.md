# Student Mark Management System

A full-stack Spring Boot + Spring Data JPA + H2 + HTML/Bootstrap/JavaScript application.

## Requirements
- Java 17+
- Maven 3.6+

## Run
1. Extract the ZIP.
2. Open a terminal in the `StudentMarkManagementSystem` folder.
3. Run `mvn spring-boot:run`.
4. Open http://localhost:8080

The H2 in-memory database is created automatically. Data resets when the application stops.
H2 console: http://localhost:8080/h2-console (JDBC URL: `jdbc:h2:mem:marksdb`, username `sa`, blank password).

## REST API
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/v1/marks` | List all records |
| GET | `/api/v1/marks/{id}` | Get one record |
| POST | `/api/v1/marks` | Create record |
| PUT | `/api/v1/marks/{id}` | Update record |
| DELETE | `/api/v1/marks/{id}` | Delete record |
| GET | `/api/v1/marks/reports/threshold?minMarks=35` | Marks greater than or equal to threshold |
| GET | `/api/v1/marks/reports/subject?subject=Mathematics` | Case-insensitive subject report |
| GET | `/api/v1/marks/reports/top?limit=5` | Top N students by marks |

## Sample POST JSON
```json
{
  "studentName": "Ananya",
  "subject": "Mathematics",
  "marks": 92,
  "examDate": "2026-11-30"
}
```

Marks are validated from 0 to 100; student name and subject cannot be blank.
Top-N uses `PageRequest.of(0, limit)` with descending marks ordering, allowing the limit to be selected by the API caller.
