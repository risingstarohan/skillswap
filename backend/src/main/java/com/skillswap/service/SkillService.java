package com.skillswap.service;

import com.skillswap.dto.SkillDtos.*;
import com.skillswap.dto.StudentDtos.StudentDto;
import com.skillswap.entity.*;
import com.skillswap.exception.ApiException;
import com.skillswap.mapper.Mapper;
import com.skillswap.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
public class SkillService {
    private final SkillRepository skills;
    private final StudentTeachSkillRepository teachRepo;
    private final StudentLearnSkillRepository learnRepo;
    private final ExchangeRequestRepository requests;
    private final Mapper mapper;

    public SkillService(SkillRepository skills, StudentTeachSkillRepository teachRepo, StudentLearnSkillRepository learnRepo,
                        ExchangeRequestRepository requests, Mapper mapper) {
        this.skills = skills;
        this.teachRepo = teachRepo;
        this.learnRepo = learnRepo;
        this.requests = requests;
        this.mapper = mapper;
    }

    private Map<Long, Integer> teacherCounts() {
        Map<Long, Integer> m = new HashMap<>();
        for (Object[] row : teachRepo.countTeachersPerSkill()) m.put((Long) row[0], ((Number) row[1]).intValue());
        return m;
    }

    @Transactional(readOnly = true)
    public List<SkillDto> list(String q, String category, String sort) {
        Map<Long, Integer> counts = teacherCounts();
        String needle = q == null ? "" : q.trim().toLowerCase();
        List<SkillDto> out = new ArrayList<>(skills.findAll().stream()
                .filter(s -> needle.isEmpty() || s.getName().toLowerCase().contains(needle)
                        || (s.getDescription() != null && s.getDescription().toLowerCase().contains(needle)))
                .filter(s -> category == null || category.isBlank() || s.getCategory().equalsIgnoreCase(category))
                .map(s -> mapper.skill(s, counts.getOrDefault(s.getId(), 0))).toList());
        Comparator<SkillDto> byName = Comparator.comparing(s -> s.name().toLowerCase());
        if ("category".equalsIgnoreCase(sort)) out.sort(Comparator.comparing((SkillDto s) -> s.category().toLowerCase()).thenComparing(byName));
        else if ("popular".equalsIgnoreCase(sort)) out.sort(Comparator.comparingInt(SkillDto::teacherCount).reversed().thenComparing(byName));
        else out.sort(byName);
        return out;
    }

    @Transactional(readOnly = true)
    public List<String> categories() { return skills.findDistinctCategories(); }

    @Transactional(readOnly = true)
    public List<StudentDto> studentsBySkill(Long skillId, String type) {
        if (!skills.existsById(skillId)) throw ApiException.notFound("Skill not found");
        List<User> list;
        if ("learn".equalsIgnoreCase(type)) {
            list = learnRepo.findBySkillId(skillId).stream()
                    .map(StudentLearnSkill::getStudent)
                    .filter(u -> u.getStatus() == UserStatus.ACTIVE && u.getRole() == Role.STUDENT)
                    .distinct()
                    .toList();
        } else {
            list = teachRepo.findBySkillId(skillId).stream()
                    .map(StudentTeachSkill::getStudent)
                    .filter(u -> u.getStatus() == UserStatus.ACTIVE && u.getRole() == Role.STUDENT)
                    .distinct()
                    .toList();
        }
        return mapper.students(list);
    }

    @Transactional
    public SkillDto create(SkillRequest r) {
        if (skills.existsByNameIgnoreCase(r.name().trim())) throw ApiException.conflict("Skill already exists");
        Skill s = new Skill();
        apply(s, r);
        return mapper.skill(skills.save(s), 0);
    }

    @Transactional
    public SkillDto update(Long id, SkillRequest r) {
        Skill s = skills.findById(id).orElseThrow(() -> ApiException.notFound("Skill not found"));
        if (skills.existsByNameIgnoreCaseAndIdNot(r.name().trim(), id)) throw ApiException.conflict("Skill already exists");
        apply(s, r);
        return mapper.skill(s, teacherCounts().getOrDefault(id, 0));
    }

    @Transactional
    public void delete(Long id) {
        Skill s = skills.findById(id).orElseThrow(() -> ApiException.notFound("Skill not found"));
        if (requests.existsByOfferedSkillIdOrWantedSkillId(id, id)) throw ApiException.conflict("Skill is used by exchange requests and cannot be deleted");
        teachRepo.deleteBySkillId(id);
        learnRepo.deleteBySkillId(id);
        skills.delete(s);
    }

    private void apply(Skill s, SkillRequest r) {
        s.setName(r.name().trim());
        s.setCategory(r.category().trim());
        s.setDescription(r.description());
        s.setIcon(r.icon());
    }
}
