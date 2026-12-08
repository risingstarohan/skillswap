package com.skillswap.service;

import com.skillswap.dto.StudentDtos.*;
import com.skillswap.entity.*;
import com.skillswap.exception.ApiException;
import com.skillswap.mapper.Mapper;
import com.skillswap.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;

@Service
public class StudentService {
    private final UserRepository users;
    private final Mapper mapper;

    public StudentService(UserRepository users, Mapper mapper) {
        this.users = users;
        this.mapper = mapper;
    }

    @Transactional(readOnly = true)
    public List<StudentDto> list(String q) {
        List<User> found = (q == null || q.isBlank()) ? users.findAllByRole(Role.STUDENT)
                : users.searchByRole(Role.STUDENT, "%" + q.trim().toLowerCase() + "%");
        return mapper.students(found);
    }

    @Transactional(readOnly = true)
    public StudentDto get(Long id) {
        User u = users.findById(id).filter(x -> x.getRole() == Role.STUDENT).orElseThrow(() -> ApiException.notFound("Student not found"));
        return mapper.student(u);
    }

    @Transactional
    public StudentDto update(Long me, Long id, UpdateStudentRequest r) {
        if (!me.equals(id)) throw ApiException.forbidden("You can only edit your own profile");
        User u = users.findById(id).orElseThrow(() -> ApiException.notFound("Student not found"));
        u.setFullName(r.fullName().trim());
        StudentProfile p = u.getProfile();
        if (p == null) {
            p = new StudentProfile();
            p.setUser(u);
            u.setProfile(p);
        }
        p.setCollege(r.college());
        p.setDepartment(r.department());
        p.setYearOfStudy(r.yearOfStudy());
        p.setBio(r.bio());
        p.setProfilePictureUrl(r.profilePictureUrl());
        p.setLocation(r.location());
        p.setAvailability(r.availability());
        users.save(u);
        return mapper.student(u);
    }

    @Transactional
    public StudentDto uploadAvatar(Long me, Long id, MultipartFile file) {
        if (!me.equals(id)) throw ApiException.forbidden("You can only edit your own profile");
        if (file == null || file.isEmpty()) throw ApiException.badRequest("Please select a file to upload");

        String contentType = file.getContentType();
        if (contentType == null || !contentType.startsWith("image/")) {
            throw ApiException.badRequest("Only image files (PNG, JPEG, WebP) are allowed");
        }

        try {
            Path uploadDir = Paths.get("uploads/avatars");
            if (!Files.exists(uploadDir)) {
                Files.createDirectories(uploadDir);
            }

            String originalName = file.getOriginalFilename();
            String extension = ".jpg";
            if (originalName != null && originalName.contains(".")) {
                extension = originalName.substring(originalName.lastIndexOf(".")).toLowerCase();
            }

            String filename = "avatar_" + id + "_" + System.currentTimeMillis() + extension;
            Path filePath = uploadDir.resolve(filename);
            Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

            User u = users.findById(id).orElseThrow(() -> ApiException.notFound("Student not found"));
            StudentProfile p = u.getProfile();
            if (p == null) {
                p = new StudentProfile();
                p.setUser(u);
                u.setProfile(p);
            }
            p.setProfilePictureUrl("/uploads/avatars/" + filename);
            users.save(u);
            return mapper.student(u);
        } catch (IOException e) {
            throw ApiException.internal("Failed to save uploaded image: " + e.getMessage());
        }
    }
}
