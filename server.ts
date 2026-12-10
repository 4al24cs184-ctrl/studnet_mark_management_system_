import express from 'express';
import type { Request, Response } from 'express';
import cors from 'cors';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

interface Mark {
  id: number;
  studentId: number;
  studentName: string;
  subject: string;
  marks: number;
  examDate: string;
}

interface MarkInput {
  studentId?: unknown;
  studentName?: unknown;
  subject?: unknown;
  marks?: unknown;
  examDate?: unknown;
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// In-memory store replacing H2 / Spring Data JPA
let nextId = 1;
const marksStore: Mark[] = [];

function parseId(rawId: string | string[] | undefined): number | null {
  if (typeof rawId !== 'string' || !/^\d+$/.test(rawId)) {
    return null;
  }
  const num = Number(rawId);
  return Number.isSafeInteger(num) && num > 0 ? num : null;
}

function validateMarkInput(body: MarkInput): { ok: true; data: Omit<Mark, 'id'> } | { ok: false; error: string } {
  const studentId = typeof body.studentId === 'number' ? body.studentId : Number(body.studentId);
  if (!Number.isInteger(studentId) || studentId <= 0) {
    return { ok: false, error: 'studentId must be positive' };
  }

  if (typeof body.studentName !== 'string' || body.studentName.trim().length === 0) {
    return { ok: false, error: 'Student name cannot be blank' };
  }

  if (typeof body.subject !== 'string' || body.subject.trim().length === 0) {
    return { ok: false, error: 'Subject cannot be blank' };
  }

  const marks = typeof body.marks === 'number' ? body.marks : Number(body.marks);
  if (body.marks === '' || body.marks === null || body.marks === undefined || !Number.isInteger(marks) || marks < 0 || marks > 100) {
    return { ok: false, error: 'Marks must be between 0 and 100' };
  }

  if (typeof body.examDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(body.examDate.trim())) {
    return { ok: false, error: 'Exam date is required' };
  }

  return {
    ok: true,
    data: {
      studentId,
      studentName: body.studentName.trim(),
      subject: body.subject.trim(),
      marks,
      examDate: body.examDate.trim(),
    },
  };
}

app.get('/api/v1/marks', (_req: Request, res: Response) => {
  res.json(marksStore);
});

app.get('/api/v1/marks/reports/threshold', (req: Request, res: Response) => {
  const rawMin = req.query.minMarks;
  if (typeof rawMin !== 'string' || rawMin.trim() === '') {
    res.status(400).json({ error: 'minMarks must be between 0 and 100' });
    return;
  }
  const minMarks = Number(rawMin);
  if (!Number.isInteger(minMarks) || minMarks < 0 || minMarks > 100) {
    res.status(400).json({ error: 'minMarks must be between 0 and 100' });
    return;
  }
  res.json(marksStore.filter((m) => m.marks >= minMarks));
});

app.get('/api/v1/marks/reports/subject', (req: Request, res: Response) => {
  const rawSubject = req.query.subject;
  if (typeof rawSubject !== 'string' || rawSubject.trim().length === 0) {
    res.status(400).json({ error: 'Subject cannot be blank' });
    return;
  }
  const target = rawSubject.trim().toLowerCase();
  res.json(marksStore.filter((m) => m.subject.toLowerCase() === target));
});

app.get('/api/v1/marks/reports/top', (req: Request, res: Response) => {
  const rawLimit = req.query.limit;
  let limit = 5;
  if (rawLimit !== undefined) {
    if (typeof rawLimit !== 'string' || rawLimit.trim() === '') {
      res.status(400).json({ error: 'limit must be between 1 and 100' });
      return;
    }
    limit = Number(rawLimit);
    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
      res.status(400).json({ error: 'limit must be between 1 and 100' });
      return;
    }
  }
  const sorted = [...marksStore].sort((a, b) => b.marks - a.marks).slice(0, limit);
  res.json(sorted);
});

app.get('/api/v1/marks/:id', (req: Request, res: Response) => {
  const id = parseId(req.params.id);
  if (id === null) {
    res.status(404).json({ error: `Mark record not found: ${req.params.id}` });
    return;
  }
  const found = marksStore.find((m) => m.id === id);
  if (!found) {
    res.status(404).json({ error: `Mark record not found: ${id}` });
    return;
  }
  res.json(found);
});

app.post('/api/v1/marks', (req: Request, res: Response) => {
  const validation = validateMarkInput((req.body ?? {}) as MarkInput);
  if (!validation.ok) {
    res.status(400).json({ error: validation.error });
    return;
  }
  const created: Mark = {
    id: nextId++,
    ...validation.data,
  };
  marksStore.push(created);
  res.json(created);
});

app.put('/api/v1/marks/:id', (req: Request, res: Response) => {
  const validation = validateMarkInput((req.body ?? {}) as MarkInput);
  if (!validation.ok) {
    res.status(400).json({ error: validation.error });
    return;
  }
  const id = parseId(req.params.id);
  const existing = id !== null ? marksStore.find((m) => m.id === id) : undefined;
  if (!existing) {
    res.status(404).json({ error: `Mark record not found: ${req.params.id}` });
    return;
  }
  existing.studentId = validation.data.studentId;
  existing.studentName = validation.data.studentName;
  existing.subject = validation.data.subject;
  existing.marks = validation.data.marks;
  existing.examDate = validation.data.examDate;
  res.json(existing);
});

app.delete('/api/v1/marks/:id', (req: Request, res: Response) => {
  const id = parseId(req.params.id);
  const idx = id !== null ? marksStore.findIndex((m) => m.id === id) : -1;
  if (idx === -1) {
    res.status(404).json({ error: `Mark record not found: ${req.params.id}` });
    return;
  }
  marksStore.splice(idx, 1);
  res.type('text/plain').send('Mark record deleted successfully');
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on http://0.0.0.0:${PORT}`);
});
