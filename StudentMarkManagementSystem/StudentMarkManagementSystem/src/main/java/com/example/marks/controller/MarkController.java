package com.example.marks.controller;

import com.example.marks.model.StudentMark;
import com.example.marks.service.MarkService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/v1/marks")
@CrossOrigin
public class MarkController {
    private final MarkService service;
    public MarkController(MarkService service) { this.service = service; }

    @GetMapping public List<StudentMark> getAll() { return service.getAll(); }
    @GetMapping("/{id}") public StudentMark getOne(@PathVariable Long id) { return service.getById(id); }
    @PostMapping @ResponseStatus(HttpStatus.CREATED)
    public StudentMark create(@Valid @RequestBody StudentMark mark) { return service.create(mark); }
    @PutMapping("/{id}") public StudentMark update(@PathVariable Long id, @Valid @RequestBody StudentMark mark) {
        return service.update(id, mark);
    }
    @DeleteMapping("/{id}") @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) { service.delete(id); }

    @GetMapping("/reports/threshold")
    public List<StudentMark> threshold(@RequestParam(defaultValue = "35") Integer minMarks) {
        return service.threshold(minMarks);
    }
    @GetMapping("/reports/subject")
    public List<StudentMark> subject(@RequestParam String subject) { return service.bySubject(subject); }
    @GetMapping("/reports/top")
    public List<StudentMark> top(@RequestParam(defaultValue = "5") int limit) { return service.top(limit); }

    @ExceptionHandler({IllegalArgumentException.class})
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public ErrorResponse badRequest(Exception ex) { return new ErrorResponse(ex.getMessage()); }

    @ExceptionHandler(RuntimeException.class)
    @ResponseStatus(HttpStatus.NOT_FOUND)
    public ErrorResponse notFound(Exception ex) { return new ErrorResponse(ex.getMessage()); }

    public record ErrorResponse(String message) {}
}
