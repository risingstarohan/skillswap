package com.skillswap.service;

import com.skillswap.dto.CommonDtos.UserSkill;
import com.skillswap.dto.SkillDtos.*;
import com.skillswap.entity.*;
import com.skillswap.exception.ApiException;
import com.skillswap.mapper.Mapper;
import com.skillswap.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class MySkillService {
    private final StudentTeachSkillRepository teachRepo;
    private final StudentLearnSkillRepository learnRepo;
    private final SkillRepository skills;
    private final UserRepository users;
    private final Mapper mapper;

    public MySkillService(StudentTeachSkillRepository teachRepo, StudentLearnSkillRepository learnRepo, SkillRepository skills,
                          UserRepository users, Mapper mapper) {
        this.teachRepo = teachRepo;
        this.learnRepo = learnRepo;
        this.skills = skills;
        this.users = users;
        this.mapper = mapper;
    }

    @Transactional(readOnly = true)
    public MySkillsResponse mine(Long me) {
        return new MySkillsResponse(teachRepo.findByStudentIdOrderByIdAsc(me).stream().map(mapper::teach).toList(),
                learnRepo.findByStudentIdOrderByIdAsc(me).stream().map(mapper::learn).toList());
    }

    @Transactional
    public UserSkill addTeach(Long me, AddTeachSkillRequest r) {
        Skill skill = skills.findById(r.skillId()).orElseThrow(() -> ApiException.notFound("Skill not found"));
        if (teachRepo.existsByStudentIdAndSkillId(me, skill.getId())) throw ApiException.conflict("You already teach this skill");
        StudentTeachSkill t = new StudentTeachSkill();
        t.setStudent(users.getReferenceById(me));
        t.setSkill(skill);
        t.setLevel(r.level());
        return mapper.teach(teachRepo.save(t));
    }

    @Transactional
    public UserSkill addLearn(Long me, AddLearnSkillRequest r) {
        Skill skill = skills.findById(r.skillId()).orElseThrow(() -> ApiException.notFound("Skill not found"));
        if (learnRepo.existsByStudentIdAndSkillId(me, skill.getId())) throw ApiException.conflict("You already want to learn this skill");
        StudentLearnSkill t = new StudentLearnSkill();
        t.setStudent(users.getReferenceById(me));
        t.setSkill(skill);
        t.setPriority(r.priority());
        return mapper.learn(learnRepo.save(t));
    }

    @Transactional
    public UserSkill updateTeach(Long me, Long id, UpdateTeachSkillRequest r) {
        StudentTeachSkill t = ownTeach(me, id);
        t.setLevel(r.level());
        return mapper.teach(t);
    }

    @Transactional
    public UserSkill updateLearn(Long me, Long id, UpdateLearnSkillRequest r) {
        StudentLearnSkill t = ownLearn(me, id);
        t.setPriority(r.priority());
        return mapper.learn(t);
    }

    @Transactional
    public void deleteTeach(Long me, Long id) { teachRepo.delete(ownTeach(me, id)); }

    @Transactional
    public void deleteLearn(Long me, Long id) { learnRepo.delete(ownLearn(me, id)); }

    private StudentTeachSkill ownTeach(Long me, Long id) {
        return teachRepo.findById(id).filter(t -> t.getStudent().getId().equals(me)).orElseThrow(() -> ApiException.notFound("Teach skill not found"));
    }

    private StudentLearnSkill ownLearn(Long me, Long id) {
        return learnRepo.findById(id).filter(t -> t.getStudent().getId().equals(me)).orElseThrow(() -> ApiException.notFound("Learn skill not found"));
    }
}
