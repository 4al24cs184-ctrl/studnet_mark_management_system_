package com.example.marks.service;

import com.example.marks.model.Mark;
import com.example.marks.repository.MarkRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class MarkService {
    private final MarkRepository repository;

    public MarkService(MarkRepository repository) { this.repository = repository; }

    public List<Mark> getAll() { return repository.findAll(); }

    public Mark getById(Long id) {
        return repository.findById(id).orElseThrow(() -> new RuntimeException("Mark record not found: " + id));
    }

    public Mark create(Mark mark) {
        validate(mark);
        mark.setId(null);
        return repository.save(mark);
    }

    public Mark update(Long id, Mark mark) {
        validate(mark);
        Mark existing = getById(id);
        existing.setStudentId(mark.getStudentId());
        existing.setStudentName(mark.getStudentName().trim());
        existing.setSubject(mark.getSubject().trim());
        existing.setMarks(mark.getMarks());
        existing.setExamDate(mark.getExamDate());
        return repository.save(existing);
    }

    public void delete(Long id) { repository.delete(getById(id)); }

    public List<Mark> byThreshold(Integer minMarks) {
        if (minMarks == null || minMarks < 0 || minMarks > 100) throw new IllegalArgumentException("minMarks must be between 0 and 100");
        return repository.findByMarksGreaterThanEqual(minMarks);
    }

    public List<Mark> bySubject(String subject) {
        if (subject == null || subject.isBlank()) throw new IllegalArgumentException("Subject cannot be blank");
        return repository.findBySubjectIgnoreCase(subject.trim());
    }

    public List<Mark> topScorers(Integer limit) {
        if (limit == null || limit < 1 || limit > 100) throw new IllegalArgumentException("limit must be between 1 and 100");
        return repository.findAllByOrderByMarksDesc(PageRequest.of(0, limit));
    }

    private void validate(Mark mark) {
        if (mark.getStudentId() == null || mark.getStudentId() <= 0) throw new IllegalArgumentException("studentId must be positive");
        if (mark.getStudentName() == null || mark.getStudentName().isBlank()) throw new IllegalArgumentException("Student name cannot be blank");
        if (mark.getSubject() == null || mark.getSubject().isBlank()) throw new IllegalArgumentException("Subject cannot be blank");
        if (mark.getMarks() == null || mark.getMarks() < 0 || mark.getMarks() > 100) throw new IllegalArgumentException("Marks must be between 0 and 100");
        if (mark.getExamDate() == null) throw new IllegalArgumentException("Exam date is required");
    }
}
