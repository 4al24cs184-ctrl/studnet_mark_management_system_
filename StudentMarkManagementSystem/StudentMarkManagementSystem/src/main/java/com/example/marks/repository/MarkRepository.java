package com.example.marks.repository;

import com.example.marks.model.StudentMark;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface MarkRepository extends JpaRepository<StudentMark, Long> {
    List<StudentMark> findByMarksGreaterThanEqual(Integer marks);
    List<StudentMark> findBySubjectIgnoreCase(String subject);
    List<StudentMark> findByOrderByMarksDesc(Pageable pageable);
}
