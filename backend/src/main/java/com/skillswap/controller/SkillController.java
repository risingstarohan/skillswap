package com.skillswap.controller;

import com.skillswap.dto.SkillDtos.*;
import com.skillswap.dto.StudentDtos.StudentDto;
import com.skillswap.service.SkillService;
import com.skillswap.util.PageUtil;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/skills")
@Tag(name = "Skills")
public class SkillController {
    private final SkillService service;
    public SkillController(SkillService service) { this.service = service; }

    @Operation(summary = "Skill catalogue (q, category, sort=name|category|popular)")
    @GetMapping
    public List<SkillDto> list(@RequestParam(required = false) String q, @RequestParam(required = false) String category,
                               @RequestParam(required = false) String sort, @RequestParam(required = false) Integer page,
                               @RequestParam(required = false) Integer size, HttpServletResponse res) {
        return PageUtil.apply(service.list(q, category, sort), page, size, res);
    }

    @GetMapping("/categories")
    public List<String> categories() { return service.categories(); }

    @Operation(summary = "Get students who have or want this skill")
    @GetMapping("/{id}/students")
    public List<StudentDto> students(@PathVariable Long id, @RequestParam(required = false, defaultValue = "teach") String type) {
        return service.studentsBySkill(id, type);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public SkillDto create(@Valid @RequestBody SkillRequest r) { return service.create(r); }

    @Operation(summary = "Update skill (ADMIN)")
    @PutMapping("/{id}")
    public SkillDto update(@PathVariable Long id, @Valid @RequestBody SkillRequest r) { return service.update(id, r); }

    @Operation(summary = "Delete skill (ADMIN)")
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) { service.delete(id); }
}
