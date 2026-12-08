package com.skillswap.controller;

import com.skillswap.dto.StudentDtos.*;
import com.skillswap.service.StudentService;
import com.skillswap.util.CurrentUser;
import com.skillswap.util.PageUtil;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/students")
@Tag(name = "Students")
public class StudentController {
    private final StudentService service;
    public StudentController(StudentService service) { this.service = service; }

    @Operation(summary = "List/search students")
    @GetMapping
    public List<StudentDto> list(@RequestParam(required = false) String q, @RequestParam(required = false) Integer page,
                                 @RequestParam(required = false) Integer size, HttpServletResponse res) {
        return PageUtil.apply(service.list(q), page, size, res);
    }

    @Operation(summary = "Student profile")
    @GetMapping("/{id}")
    public StudentDto get(@PathVariable Long id) { return service.get(id); }

    @Operation(summary = "Update own profile")
    @PutMapping("/{id}")
    public StudentDto update(@PathVariable Long id, @Valid @RequestBody UpdateStudentRequest r) { return service.update(CurrentUser.id(), id, r); }

    @Operation(summary = "Upload profile picture from device gallery")
    @PostMapping(value = "/{id}/avatar", consumes = org.springframework.http.MediaType.MULTIPART_FORM_DATA_VALUE)
    public StudentDto uploadAvatar(@PathVariable Long id, @RequestParam("file") org.springframework.web.multipart.MultipartFile file) {
        return service.uploadAvatar(CurrentUser.id(), id, file);
    }
}
