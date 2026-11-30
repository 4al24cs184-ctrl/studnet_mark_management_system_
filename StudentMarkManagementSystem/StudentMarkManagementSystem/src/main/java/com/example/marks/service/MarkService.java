package com.example.marks.service;

import com.example.marks.model.StudentMark;
import com.example.marks.repository.MarkRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class MarkService {
    private final MarkRepository repository;
    public MarkService(MarkRepository repository) { this.repository = repository; }

    public List<StudentMark> getAll() { return repository.findAll(); }
    public StudentMark getById(Long id) {
        return repository.findById(id).orElseThrow(() -> new RuntimeException("Mark record not found: " + id));
    }
    public StudentMark create(StudentMark mark) { validate(mark); return repository.save(mark); }
    public StudentMark update(Long id, StudentMark input) {
        validate(input);
        StudentMark current = getById(id);
        current.setStudentName(input.getStudentName());
        current.setSubject(input.getSubject());
        current.setMarks(input.getMarks());
        current.setExamDate(input.getExamDate());
        return repository.save(current);
    }
    public void delete(Long id) {
        if (!repository.existsById(id)) throw new RuntimeException("Mark record not found: " + id);
        repository.deleteById(id);
    }
    public List<StudentMark> threshold(Integer minMarks) {
        return repository.findByMarksGreaterThanEqual(minMarks);
    }
    public List<StudentMark> bySubject(String subject) {
        return repository.findBySubjectIgnoreCase(subject);
    }
    public List<StudentMark> top(int limit) {
        if (limit < 1 || limit > 100) throw new IllegalArgumentException("limit must be between 1 and 100");
        return repository.findByOrderByMarksDesc(PageRequest.of(0, limit));
    }
    private void validate(StudentMark mark) {
        if (mark.getMarks() == null || mark.getMarks() < 0 || mark.getMarks() > 100)
            throw new IllegalArgumentException("Marks must be between 0 and 100");
        if (mark.getSubject() == null || mark.getSubject().isBlank())
            throw new IllegalArgumentException("Subject cannot be blank");
        if (mark.getStudentName() == null || mark.getStudentName().isBlank())
            throw new IllegalArgumentException("Student name cannot be blank");
        if (mark.getExamDate() == null) throw new IllegalArgumentException("Exam date is required");
    }
}
