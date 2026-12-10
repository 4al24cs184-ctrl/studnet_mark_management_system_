import express from 'express';
import type { Request, Response } from 'express';
import cors from 'cors';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Layer 3/4 DTO & Entity Model matching StudentMarks table:
// StudentID (INT, PRIMARY KEY, AUTO_INCREMENT)
// StudentName (VARCHAR(100), NOT NULL)
// Subject (VARCHAR(50), NOT NULL)
// Marks (INT, NOT NULL)
// ExamDate (DATE, NOT NULL)
export interface StudentMarkDTO {
  studentId: number;
  studentName: string;
  subject: string;
  marks: number;
  examDate: string;
}

interface StudentMarkInput {
  studentName?: unknown;
  subject?: unknown;
  marks?: unknown;
  examDate?: unknown;
}

class BadRequestError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'BadRequestError';
  }
}

class NotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'NotFoundError';
  }
}

// ============================================================================
// Layer 3: Persistence Layer (Repository)
// ============================================================================
let nextStudentId = 7;
const studentMarksTable: StudentMarkDTO[] = [
  { studentId: 1, studentName: 'Anni', subject: 'OS', marks: 80, examDate: '2026-05-02' },
  { studentId: 2, studentName: 'Sharvari', subject: 'Java', marks: 88, examDate: '2026-12-03' },
  { studentId: 3, studentName: 'Sharath', subject: 'DBMS', marks: 34, examDate: '2026-04-12' },
  { studentId: 4, studentName: 'Aravind', subject: 'Java', marks: 92, examDate: '2026-12-01' },
  { studentId: 5, studentName: 'Priya Sharma', subject: 'Data Structures', marks: 68, examDate: '2026-11-18' },
  { studentId: 6, studentName: 'Rohan Das', subject: 'Python', marks: 55, examDate: '2026-11-25' },
];

const markRepository = {
  findAll(): StudentMarkDTO[] {
    return [...studentMarksTable];
  },

  findById(studentId: number): StudentMarkDTO | undefined {
    return studentMarksTable.find((record) => record.studentId === studentId);
  },

  save(record: Omit<StudentMarkDTO, 'studentId'>, existingId?: number): StudentMarkDTO {
    if (existingId !== undefined) {
      const existing = studentMarksTable.find((r) => r.studentId === existingId);
      if (!existing) {
        throw new NotFoundError(`Mark record not found for StudentID: ${existingId}`);
      }
      existing.studentName = record.studentName;
      existing.subject = record.subject;
      existing.marks = record.marks;
      existing.examDate = record.examDate;
      return { ...existing };
    }

    const created: StudentMarkDTO = {
      studentId: nextStudentId++,
      studentName: record.studentName,
      subject: record.subject,
      marks: record.marks,
      examDate: record.examDate,
    };
    studentMarksTable.push(created);
    return { ...created };
  },

  deleteById(studentId: number): void {
    const idx = studentMarksTable.findIndex((record) => record.studentId === studentId);
    if (idx === -1) {
      throw new NotFoundError(`Mark record not found for StudentID: ${studentId}`);
    }
    studentMarksTable.splice(idx, 1);
  },

  findByMarksGreaterThanEqual(minMarks: number): StudentMarkDTO[] {
    return studentMarksTable.filter((record) => record.marks >= minMarks);
  },

  findBySubjectIgnoreCase(subject: string): StudentMarkDTO[] {
    const target = subject.toLowerCase();
    return studentMarksTable.filter((record) => record.subject.toLowerCase() === target);
  },

  findTopNByOrderByMarksDesc(limit: number): StudentMarkDTO[] {
    return [...studentMarksTable]
      .sort((a, b) => b.marks - a.marks || a.studentId - b.studentId)
      .slice(0, limit);
  },
};

// ============================================================================
// Layer 2: Business Logic Layer (Service Interface & Implementation)
// ============================================================================
interface MarkService {
  getAll(): StudentMarkDTO[];
  getById(studentId: number): StudentMarkDTO;
  create(input: StudentMarkInput): StudentMarkDTO;
  update(studentId: number, input: StudentMarkInput): StudentMarkDTO;
  delete(studentId: number): void;
  byThreshold(minMarks: number): StudentMarkDTO[];
  bySubject(subject: string): StudentMarkDTO[];
  topScorers(limit: number): StudentMarkDTO[];
}

function validateMarkInput(input: StudentMarkInput): Omit<StudentMarkDTO, 'studentId'> {
  if (typeof input.studentName !== 'string' || input.studentName.trim().length === 0) {
    throw new BadRequestError('Student name cannot be blank');
  }
  const studentName = input.studentName.trim();
  if (studentName.length > 100) {
    throw new BadRequestError('Student name must not exceed 100 characters');
  }

  if (typeof input.subject !== 'string' || input.subject.trim().length === 0) {
    throw new BadRequestError('Subject cannot be blank');
  }
  const subject = input.subject.trim();
  if (subject.length > 50) {
    throw new BadRequestError('Subject must not exceed 50 characters');
  }

  const marks = typeof input.marks === 'number' ? input.marks : Number(input.marks);
  if (
    input.marks === '' ||
    input.marks === null ||
    input.marks === undefined ||
    !Number.isInteger(marks) ||
    marks < 0 ||
    marks > 100
  ) {
    throw new BadRequestError('Marks must be between 0 and 100');
  }

  if (typeof input.examDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(input.examDate.trim())) {
    throw new BadRequestError('Exam date is required (YYYY-MM-DD)');
  }
  const examDate = input.examDate.trim();

  return { studentName, subject, marks, examDate };
}

const markService: MarkService = {
  getAll(): StudentMarkDTO[] {
    return markRepository.findAll();
  },

  getById(studentId: number): StudentMarkDTO {
    const found = markRepository.findById(studentId);
    if (!found) {
      throw new NotFoundError(`Mark record not found for StudentID: ${studentId}`);
    }
    return found;
  },

  create(input: StudentMarkInput): StudentMarkDTO {
    const validated = validateMarkInput(input);
    return markRepository.save(validated);
  },

  update(studentId: number, input: StudentMarkInput): StudentMarkDTO {
    const validated = validateMarkInput(input);
    return markRepository.save(validated, studentId);
  },

  delete(studentId: number): void {
    markRepository.deleteById(studentId);
  },

  byThreshold(minMarks: number): StudentMarkDTO[] {
    if (!Number.isInteger(minMarks) || minMarks < 0 || minMarks > 100) {
      throw new BadRequestError('minMarks must be between 0 and 100');
    }
    return markRepository.findByMarksGreaterThanEqual(minMarks);
  },

  bySubject(subject: string): StudentMarkDTO[] {
    const trimmed = subject.trim();
    if (!trimmed) {
      throw new BadRequestError('Subject cannot be blank');
    }
    if (trimmed.length > 50) {
      throw new BadRequestError('Subject must not exceed 50 characters');
    }
    return markRepository.findBySubjectIgnoreCase(trimmed);
  },

  topScorers(limit: number): StudentMarkDTO[] {
    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
      throw new BadRequestError('limit must be between 1 and 100');
    }
    return markRepository.findTopNByOrderByMarksDesc(limit);
  },
};

// ============================================================================
// Layer 1: Presentation Layer (REST API Controller)
// ============================================================================
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

function parsePositiveIntId(raw: string | string[] | undefined): number {
  if (typeof raw !== 'string' || !/^\d+$/.test(raw)) {
    throw new BadRequestError(`Invalid StudentID: ${String(raw)}`);
  }
  const parsed = Number(raw);
  if (!Number.isSafeInteger(parsed) || parsed <= 0) {
    throw new BadRequestError(`Invalid StudentID: ${raw}`);
  }
  return parsed;
}

function handleControllerError(err: unknown, res: Response): void {
  if (err instanceof BadRequestError) {
    res.status(400).json({ error: err.message });
    return;
  }
  if (err instanceof NotFoundError) {
    res.status(404).json({ error: err.message });
    return;
  }
  console.error('Unexpected server error:', err);
  res.status(500).json({ error: 'Internal server error' });
}

// MarkDisplay: GET /api/v1/marks -> 200 OK
app.get('/api/v1/marks', (_req: Request, res: Response) => {
  res.status(200).json(markService.getAll());
});

// Rep: Threshold: GET /api/v1/marks/reports/threshold?minMarks=... -> 200 OK
app.get('/api/v1/marks/reports/threshold', (req: Request, res: Response) => {
  try {
    const rawMin = req.query.minMarks;
    if (typeof rawMin !== 'string' || rawMin.trim() === '') {
      throw new BadRequestError('minMarks must be between 0 and 100');
    }
    const minMarks = Number(rawMin);
    res.status(200).json(markService.byThreshold(minMarks));
  } catch (err) {
    handleControllerError(err, res);
  }
});

// Rep: Subject: GET /api/v1/marks/reports/subject?subject=... -> 200 OK
app.get('/api/v1/marks/reports/subject', (req: Request, res: Response) => {
  try {
    const rawSubject = req.query.subject;
    if (typeof rawSubject !== 'string') {
      throw new BadRequestError('Subject cannot be blank');
    }
    res.status(200).json(markService.bySubject(rawSubject));
  } catch (err) {
    handleControllerError(err, res);
  }
});

// Rep: TopScorers: GET /api/v1/marks/reports/top?limit=... -> 200 OK
app.get('/api/v1/marks/reports/top', (req: Request, res: Response) => {
  try {
    const rawLimit = req.query.limit;
    let limit = 5;
    if (rawLimit !== undefined) {
      if (typeof rawLimit !== 'string' || rawLimit.trim() === '') {
        throw new BadRequestError('limit must be between 1 and 100');
      }
      limit = Number(rawLimit);
    }
    res.status(200).json(markService.topScorers(limit));
  } catch (err) {
    handleControllerError(err, res);
  }
});

// MarkGetById: GET /api/v1/marks/{studentId} -> 200 OK
app.get('/api/v1/marks/:studentId', (req: Request, res: Response) => {
  try {
    const studentId = parsePositiveIntId(req.params.studentId);
    res.status(200).json(markService.getById(studentId));
  } catch (err) {
    handleControllerError(err, res);
  }
});

// MarkAdd: POST /api/v1/marks -> 201 Created
app.post('/api/v1/marks', (req: Request, res: Response) => {
  try {
    const created = markService.create((req.body ?? {}) as StudentMarkInput);
    res.status(201).json(created);
  } catch (err) {
    handleControllerError(err, res);
  }
});

// MarkUpdate: PUT /api/v1/marks/{studentId} -> 200 OK
app.put('/api/v1/marks/:studentId', (req: Request, res: Response) => {
  try {
    const studentId = parsePositiveIntId(req.params.studentId);
    const updated = markService.update(studentId, (req.body ?? {}) as StudentMarkInput);
    res.status(200).json(updated);
  } catch (err) {
    handleControllerError(err, res);
  }
});

// MarkDelete: DELETE /api/v1/marks/{studentId} -> 204 No Content
app.delete('/api/v1/marks/:studentId', (req: Request, res: Response) => {
  try {
    const studentId = parsePositiveIntId(req.params.studentId);
    markService.delete(studentId);
    res.status(204).send();
  } catch (err) {
    handleControllerError(err, res);
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on http://0.0.0.0:${PORT}`);
});
