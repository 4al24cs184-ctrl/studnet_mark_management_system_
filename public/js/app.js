const API = '/api/v1/marks';

const el = id => document.getElementById(id);

let activeSection = 'marks';
let lastReportUrl = API;
let pendingDeleteStudentId = null;

// SECTION SWITCHING (Separate views for Student Marks, Add Mark, Reports & Filters)
function showSection(section) {
    activeSection = section;

    el('sectionMarks').classList.toggle('d-none', section !== 'marks');
    el('sectionAdd').classList.toggle('d-none', section !== 'add');
    el('sectionReports').classList.toggle('d-none', section !== 'reports');

    document.querySelectorAll('#sectionNav .nav-link').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.section === section);
    });

    el('alertBox').innerHTML = '';

    if (section === 'marks') {
        loadMarks();
    } else if (section === 'add') {
        showAddError('');
        el('addStudentName').focus();
    } else if (section === 'reports') {
        refreshReportView();
    }
}

// STUDENT NAME INPUT VALIDATION (Applied to both Add section & Edit modal)
function attachNameValidation(inputEl, errorFn) {
    inputEl.addEventListener('keydown', function (e) {
        if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1) {
            return;
        }
        if (!/^[A-Za-z ]$/.test(e.key)) {
            e.preventDefault();
        }
    });

    inputEl.addEventListener('paste', function (e) {
        const pastedText = e.clipboardData.getData('text');
        if (!/^[A-Za-z ]+$/.test(pastedText)) {
            e.preventDefault();
            errorFn('Only alphabet letters and spaces are allowed.');
        }
    });

    inputEl.addEventListener('beforeinput', function (e) {
        if (
            e.inputType.startsWith('insert') &&
            e.data !== null &&
            !/^[A-Za-z ]+$/.test(e.data)
        ) {
            e.preventDefault();
        }
    });
}

attachNameValidation(el('addStudentName'), showAddError);
attachNameValidation(el('studentName'), showModalError);

// API REQUEST (Handles 201 Created and 204 No Content safely)
async function request(url, options = {}) {
    const response = await fetch(url, {
        headers: {
            'Content-Type': 'application/json'
        },
        ...options
    });

    if (!response.ok) {
        const errData = await response.json().catch(() => null);
        throw new Error(
            errData?.message || errData?.error || `Request failed (${response.status})`
        );
    }

    if (response.status === 204) {
        return null;
    }

    const text = await response.text();
    return text ? JSON.parse(text) : null;
}

// ALERTS & MESSAGES
function showMessage(msg, type = 'info') {
    el('message').textContent = msg;
    el('alertBox').innerHTML =
        `<div class="alert alert-${type} alert-dismissible fade show" role="alert">
            ${escapeHtml(msg)}
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
        </div>`;
}

function showInlineError(boxId, msg) {
    const box = el(boxId);
    if (!msg) {
        box.innerHTML = '';
        return;
    }
    box.innerHTML =
        `<div class="alert alert-danger py-2 mb-2" role="alert">${escapeHtml(msg)}</div>`;
}

function showAddError(msg) {
    showInlineError('addAlertBox', msg);
}

function showModalError(msg) {
    showInlineError('modalAlertBox', msg);
}

// RESET FORMS
function resetAddForm() {
    el('addMarkForm').reset();
    showAddError('');
}

function resetForm() {
    el('markForm').reset();
    el('studentId').value = '';
    el('studentIdDisplay').value = '';
    showModalError('');
}

// HTML ESCAPE
function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[c]));
}

// SHARED FIELD VALIDATION
function validateFields(fields, errorFn) {
    const studentName = fields.nameEl.value.trim();
    const subject = fields.subjectEl.value.trim();
    const marksRaw = fields.marksEl.value;
    const marks = Number(marksRaw);
    const examDate = fields.dateEl.value;

    if (!studentName || !/^[A-Za-z ]+$/.test(studentName) || studentName.length > 100) {
        errorFn('Student name must contain only letters and spaces (max 100 characters).');
        fields.nameEl.focus();
        return null;
    }

    if (!subject || subject.length > 50) {
        errorFn('Select a valid subject (max 50 characters).');
        fields.subjectEl.focus();
        return null;
    }

    if (marksRaw === '' || !Number.isInteger(marks) || marks < 0 || marks > 100) {
        errorFn('Marks must be an integer between 0 and 100.');
        fields.marksEl.focus();
        return null;
    }

    if (!examDate) {
        errorFn('Select an Exam Date.');
        fields.dateEl.focus();
        return null;
    }

    return { studentName, subject, marks, examDate };
}

// RENDER TABLE ROWS INTO TARGET TBODY
function renderRows(tbodyId, data) {
    const rows = Array.isArray(data) ? data : [];

    el(tbodyId).innerHTML = rows.map(m => `
        <tr>
            <td>${m.studentId}</td>
            <td>${escapeHtml(m.studentName)}</td>
            <td>${escapeHtml(m.subject)}</td>
            <td>
                <strong>${m.marks}</strong>
                ${
                    m.marks >= 75
                        ? '<span class="badge bg-success ms-1">Distinction</span>'
                        : m.marks >= 40
                        ? '<span class="badge bg-primary ms-1">Pass</span>'
                        : '<span class="badge bg-danger ms-1">Fail</span>'
                }
            </td>
            <td>${escapeHtml(m.examDate)}</td>
            <td>
                <button class="btn btn-sm btn-warning"
                        onclick="editMark(${m.studentId})">
                    Edit
                </button>
                <button class="btn btn-sm btn-danger"
                        onclick="confirmDeleteMark(${m.studentId})">
                    Delete
                </button>
            </td>
        </tr>
    `).join('');

    if (!rows.length) {
        el(tbodyId).innerHTML = `
            <tr>
                <td colspan="6" class="text-center text-muted">
                    No records found
                </td>
            </tr>
        `;
    }
}

// LOAD ALL MARKS (Section 1)
async function loadMarks() {
    try {
        renderRows('rows', await request(API));
        el('message').textContent = 'All records loaded';
    } catch (e) {
        showMessage(e.message, 'danger');
    }
}

async function refreshActiveSection() {
    if (activeSection === 'reports') {
        await refreshReportView();
    } else {
        await loadMarks();
    }
}

// ADD MARK (Section 2 -> POST /api/v1/marks -> 201 Created)
el('addMarkForm').addEventListener('submit', async e => {
    e.preventDefault();
    showAddError('');

    const body = validateFields(
        {
            nameEl: el('addStudentName'),
            subjectEl: el('addSubject'),
            marksEl: el('addMarks'),
            dateEl: el('addExamDate')
        },
        showAddError
    );
    if (!body) return;

    try {
        const created = await request(API, {
            method: 'POST',
            body: JSON.stringify(body)
        });

        resetAddForm();
        showMessage(`Mark record #${created.studentId} added successfully`, 'success');
    } catch (err) {
        showAddError(err.message);
        showMessage(err.message, 'danger');
    }
});

// UPDATE MARK (Edit Modal Form -> PUT /api/v1/marks/{studentId} -> 200 OK)
el('markForm').addEventListener('submit', async e => {
    e.preventDefault();
    showModalError('');

    const studentId = el('studentId').value;
    if (!studentId) return;

    const body = validateFields(
        {
            nameEl: el('studentName'),
            subjectEl: el('subject'),
            marksEl: el('marks'),
            dateEl: el('examDate')
        },
        showModalError
    );
    if (!body) return;

    try {
        await request(`${API}/${encodeURIComponent(studentId)}`, {
            method: 'PUT',
            body: JSON.stringify(body)
        });

        bootstrap.Modal.getOrCreateInstance(el('markModal')).hide();
        resetForm();
        await refreshActiveSection();
        showMessage('Updated successfully', 'success');
    } catch (err) {
        showModalError(err.message);
        showMessage(err.message, 'danger');
    }
});

// EDIT MARK
async function editMark(studentId) {
    try {
        showModalError('');
        const m = await request(`${API}/${encodeURIComponent(studentId)}`);

        el('studentId').value = m.studentId;
        el('studentIdDisplay').value = m.studentId;
        el('studentName').value = m.studentName;

        const subjectSelect = el('subject');
        const matchedOption = Array.from(subjectSelect.options).find(
            opt => opt.value.toLowerCase() === String(m.subject).toLowerCase()
        );
        if (matchedOption) {
            subjectSelect.value = matchedOption.value;
        } else {
            const customOption = new Option(m.subject, m.subject);
            subjectSelect.add(customOption);
            subjectSelect.value = m.subject;
        }

        el('marks').value = m.marks;
        el('examDate').value = m.examDate;

        bootstrap.Modal.getOrCreateInstance(el('markModal')).show();
    } catch (e) {
        showMessage(e.message, 'danger');
    }
}

// DELETE MARK (Modal Confirmation + 204 No Content support)
function confirmDeleteMark(studentId) {
    pendingDeleteStudentId = studentId;
    el('deleteStudentIdText').textContent = `#${studentId}`;
    bootstrap.Modal.getOrCreateInstance(el('deleteModal')).show();
}

el('confirmDeleteBtn').addEventListener('click', async () => {
    if (pendingDeleteStudentId === null) return;
    const idToDelete = pendingDeleteStudentId;
    pendingDeleteStudentId = null;

    try {
        await request(`${API}/${encodeURIComponent(idToDelete)}`, {
            method: 'DELETE'
        });
        bootstrap.Modal.getOrCreateInstance(el('deleteModal')).hide();
        await refreshActiveSection();
        showMessage('Deleted successfully', 'success');
    } catch (e) {
        bootstrap.Modal.getOrCreateInstance(el('deleteModal')).hide();
        showMessage(e.message, 'danger');
    }
});

// REPORTS (Section 3 — Uses URLSearchParams per integration checklist)
async function refreshReportView() {
    try {
        renderRows('reportRows', await request(lastReportUrl));
        el('reportMessage').textContent =
            lastReportUrl === API ? 'All records loaded' : 'Report results loaded';
    } catch (e) {
        showMessage(e.message, 'danger');
    }
}

async function loadReportAll() {
    lastReportUrl = API;
    await refreshReportView();
    showMessage('All records loaded', 'success');
}

async function report(type) {
    let url = '';

    if (type === 'threshold') {
        const v = el('minMarks').value;
        if (v === '') {
            showMessage('Enter minimum marks (0–100)', 'warning');
            el('minMarks').focus();
            return;
        }
        const num = Number(v);
        if (!Number.isInteger(num) || num < 0 || num > 100) {
            showMessage('Minimum marks must be an integer between 0 and 100', 'warning');
            el('minMarks').focus();
            return;
        }
        const params = new URLSearchParams({ minMarks: String(num) });
        url = `${API}/reports/threshold?${params.toString()}`;
    }

    if (type === 'subject') {
        const v = el('filterSubject').value.trim();
        if (!v) {
            showMessage('Select a subject to filter', 'warning');
            el('filterSubject').focus();
            return;
        }
        const params = new URLSearchParams({ subject: v });
        url = `${API}/reports/subject?${params.toString()}`;
    }

    if (type === 'top') {
        const v = el('limit').value || '5';
        const num = Number(v);
        if (!Number.isInteger(num) || num < 1 || num > 100) {
            showMessage('Top scorers limit must be between 1 and 100', 'warning');
            el('limit').focus();
            return;
        }
        const params = new URLSearchParams({ limit: String(num) });
        url = `${API}/reports/top?${params.toString()}`;
    }

    lastReportUrl = url;

    try {
        renderRows('reportRows', await request(url));
        el('reportMessage').textContent = 'Report results loaded';
        showMessage('Report results loaded', 'success');
    } catch (e) {
        showMessage(e.message, 'danger');
    }
}

// INITIAL LOAD
showSection('add');
