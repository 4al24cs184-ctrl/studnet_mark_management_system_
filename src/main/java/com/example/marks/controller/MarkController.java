package com.example.marks.controller;

import com.example.marks.model.Mark;
import com.example.marks.service.MarkService;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/v1/marks")
@CrossOrigin(origins = "*")
public class MarkController {
    private final MarkService service;
    public MarkController(MarkService service) { this.service = service; }

    @GetMapping public List<Mark> getAll() { return service.getAll(); }
    @GetMapping("/{id}") public Mark getById(@PathVariable Long id) { return service.getById(id); }
    @PostMapping public Mark create(@RequestBody Mark mark) { return service.create(mark); }
    @PutMapping("/{id}") public Mark update(@PathVariable Long id, @RequestBody Mark mark) { return service.update(id, mark); }
    @DeleteMapping("/{id}") public String delete(@PathVariable Long id) {
        service.delete(id);
        return "Mark record deleted successfully";
    }

    @GetMapping("/reports/threshold")
    public List<Mark> threshold(@RequestParam Integer minMarks) { return service.byThreshold(minMarks); }

    @GetMapping("/reports/subject")
    public List<Mark> subject(@RequestParam String subject) { return service.bySubject(subject); }

    @GetMapping("/reports/top")
    public List<Mark> top(@RequestParam(defaultValue = "5") Integer limit) { return service.topScorers(limit); }
}
