
const API_URL = "/api/v1/marks";

const markForm = document.getElementById("markForm");

let allStudentMarks = [];

function getPassingMarks(subject) {
    const subjectName = subject.trim().toLowerCase();

    const passingCriteria = {
        "computer networks": 40,
        "mathematics": 35,
        "java": 40,
        "dbms": 35
    };

    return passingCriteria[subjectName] || 35;
}

function updateDashboard() {
    const total = allStudentMarks.length;

    let totalMarks = 0;
    let passed = 0;
    let failed = 0;

    allStudentMarks.forEach(mark => {
        totalMarks += Number(mark.marks);

        if (Number(mark.marks) >= getPassingMarks(mark.subject)) {
            passed++;
        } else {
            failed++;
        }
    });

    const average = total > 0 ? (totalMarks / total).toFixed(2) : 0;

    document.getElementById("totalStudents").textContent = total;
    document.getElementById("averageMarks").textContent = average + "%";
    document.getElementById("passedStudents").textContent = passed;
    document.getElementById("failedStudents").textContent = failed;
}

function displayMarks(marks) {
    const table = document.getElementById("markTable");
    table.innerHTML = "";

    if (marks.length === 0) {
        table.innerHTML = '<tr><td colspan="7">No records found</td></tr>';
        return;
    }

    marks.forEach(mark => {
        const passingMarks = getPassingMarks(mark.subject);

        const status = Number(mark.marks) >= passingMarks
            ? '<span class="badge bg-success">Pass</span>'
            : '<span class="badge bg-danger">Fail</span>';

        table.innerHTML += `
            <tr>
                <td>${mark.studentId}</td>
                <td>${mark.studentName}</td>
                <td>${mark.subject}</td>
                <td>${mark.marks}</td>
                <td>${status}</td>
                <td>${mark.examDate}</td>
                <td>
                    <button class="btn btn-warning btn-sm"
                    onclick="editMark(${mark.studentId})">Edit</button>

                    <button class="btn btn-danger btn-sm"
                    onclick="deleteMark(${mark.studentId})">Delete</button>
                </td>
            </tr>
        `;
    });
}

async function getAllMarks() {
    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Failed to fetch student records");
        }

        allStudentMarks = await response.json();

        updateDashboard();
        displayMarks(allStudentMarks);

    } catch (error) {
        alert(error.message);
    }
}

function searchStudent() {
    const searchValue = document.getElementById("searchStudent")
        .value.trim().toLowerCase();

    const filteredMarks = allStudentMarks.filter(mark =>
        mark.studentName.toLowerCase().includes(searchValue)
    );

    displayMarks(filteredMarks);
}

markForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const studentId = document.getElementById("studentId").value;

    const mark = {
        studentName: document.getElementById("studentName").value.trim(),
        subject: document.getElementById("subject").value.trim(),
        marks: Number(document.getElementById("marks").value),
        examDate: document.getElementById("examDate").value
    };

    if (!mark.studentName || !mark.subject || !mark.examDate ||
        mark.marks < 0 || mark.marks > 100) {
        alert("Please enter valid details and marks between 0 and 100.");
        return;
    }

    try {
        const response = await fetch(
            studentId ? `${API_URL}/${studentId}` : API_URL,
            {
                method: studentId ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(mark)
            }
        );

        if (!response.ok) {
            throw new Error("Unable to save student marks");
        }

        alert(studentId ? "Marks updated successfully!" : "Marks saved successfully!");

        markForm.reset();
        document.getElementById("studentId").value = "";

        await getAllMarks();

    } catch (error) {
        alert(error.message);
    }
});

async function editMark(id) {
    try {
        const response = await fetch(`${API_URL}/${id}`);

        if (!response.ok) {
            throw new Error("Unable to get student details");
        }

        const mark = await response.json();

        document.getElementById("studentId").value = mark.studentId;
        document.getElementById("studentName").value = mark.studentName;
        document.getElementById("subject").value = mark.subject;
        document.getElementById("marks").value = mark.marks;
        document.getElementById("examDate").value = mark.examDate;

        window.scrollTo(0, 0);

    } catch (error) {
        alert(error.message);
    }
}

async function deleteMark(id) {
    if (!confirm("Are you sure you want to delete this record?")) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        if (!response.ok) {
            throw new Error("Unable to delete student record");
        }

        alert("Student record deleted successfully!");

        await getAllMarks();

    } catch (error) {
        alert(error.message);
    }
}

async function generateReport(url) {
    try {
        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Unable to generate report");
        }

        const marks = await response.json();
        const table = document.getElementById("reportTable");

        table.innerHTML = "";

        if (marks.length === 0) {
            table.innerHTML = '<tr><td colspan="5">No records found</td></tr>';
            return;
        }

        marks.forEach(mark => {
            table.innerHTML += `
                <tr>
                    <td>${mark.studentId}</td>
                    <td>${mark.studentName}</td>
                    <td>${mark.subject}</td>
                    <td>${mark.marks}</td>
                    <td>${mark.examDate}</td>
                </tr>
            `;
        });

    } catch (error) {
        alert(error.message);
    }
}

function getThresholdReport() {
    const minMarks = document.getElementById("minMarks").value;

    if (minMarks === "" || Number(minMarks) < 0 || Number(minMarks) > 100) {
        alert("Enter a minimum mark between 0 and 100.");
        return;
    }

    generateReport(`${API_URL}/reports/threshold?minMarks=${minMarks}`);
}

function getSubjectReport() {
    const subject = document.getElementById("reportSubject").value.trim();

    if (!subject) {
        alert("Please enter a subject name.");
        return;
    }

    generateReport(`${API_URL}/reports/subject?subject=${encodeURIComponent(subject)}`);
}

function getTopReport() {
    const limit = Number(document.getElementById("topLimit").value);

    if (!Number.isInteger(limit) || limit < 1) {
        alert("Enter a valid limit greater than zero.");
        return;
    }

    generateReport(`${API_URL}/reports/top?limit=${limit}`);
}

getAllMarks();
