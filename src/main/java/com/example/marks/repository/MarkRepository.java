package com.example.marks.repository;

import com.example.marks.model.Mark;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface MarkRepository extends JpaRepository<Mark, Long> {
    List<Mark> findByMarksGreaterThanEqual(Integer minMarks);
    List<Mark> findBySubjectIgnoreCase(String subject);
    List<Mark> findAllByOrderByMarksDesc(Pageable pageable);
}
