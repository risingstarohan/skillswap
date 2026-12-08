package com.skillswap.service;

import com.skillswap.dto.CommonDtos.SkillRef;
import com.skillswap.dto.MatchDto;
import com.skillswap.dto.StudentDtos.StudentDto;
import com.skillswap.entity.*;
import com.skillswap.mapper.Mapper;
import com.skillswap.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class MatchService {
    private final UserRepository users;
    private final StudentTeachSkillRepository teachRepo;
    private final StudentLearnSkillRepository learnRepo;
    private final Mapper mapper;

    public MatchService(UserRepository users, StudentTeachSkillRepository teachRepo, StudentLearnSkillRepository learnRepo, Mapper mapper) {
        this.users = users;
        this.teachRepo = teachRepo;
        this.learnRepo = learnRepo;
        this.mapper = mapper;
    }

    /**
     * Rule-based reciprocal matching (no ML):
     *   canLearnFromThem = my LEARN skills  intersect  their TEACH skills
     *   canTeachThem     = my TEACH skills  intersect  their LEARN skills
     * A candidate is a match only if BOTH sets are non-empty (a real two-way swap).
     *   matchPercentage = min(100, round(100 * (|a| + |b|) / (|myLearn| + |theirLearn|)))
     * i.e. how much of both people's learning wishes can be satisfied by this swap.
     */
    @Transactional(readOnly = true)
    public List<MatchDto> matches(Long me) {
        Map<Long, Skill> myTeach = teachRepo.findByStudentIdOrderByIdAsc(me).stream().collect(Collectors.toMap(t -> t.getSkill().getId(), StudentTeachSkill::getSkill, (a, b) -> a, LinkedHashMap::new));
        Map<Long, Skill> myLearn = learnRepo.findByStudentIdOrderByIdAsc(me).stream().collect(Collectors.toMap(t -> t.getSkill().getId(), StudentLearnSkill::getSkill, (a, b) -> a, LinkedHashMap::new));
        if (myTeach.isEmpty() || myLearn.isEmpty()) return List.of();

        List<User> others = users.findAllByRole(Role.STUDENT).stream()
                .filter(u -> !u.getId().equals(me) && u.getStatus() == UserStatus.ACTIVE).toList();
        List<Long> ids = others.stream().map(User::getId).toList();
        Map<Long, Map<Long, Skill>> theirTeach = group(teachRepo.findByStudentIdIn(ids).stream().map(t -> Map.entry(t.getStudent().getId(), t.getSkill())).toList());
        Map<Long, Map<Long, Skill>> theirLearn = group(learnRepo.findByStudentIdIn(ids).stream().map(t -> Map.entry(t.getStudent().getId(), t.getSkill())).toList());

        record Candidate(User user, int pct, List<SkillRef> learn, List<SkillRef> teach) {}
        List<Candidate> found = new ArrayList<>();
        for (User o : others) {
            Map<Long, Skill> oTeach = theirTeach.getOrDefault(o.getId(), Map.of());
            Map<Long, Skill> oLearn = theirLearn.getOrDefault(o.getId(), Map.of());
            List<SkillRef> a = myLearn.values().stream().filter(s -> oTeach.containsKey(s.getId())).map(mapper::ref).toList();
            List<SkillRef> b = myTeach.values().stream().filter(s -> oLearn.containsKey(s.getId())).map(mapper::ref).toList();
            if (a.isEmpty() || b.isEmpty()) continue;
            int pct = (int) Math.min(100, Math.round(100.0 * (a.size() + b.size()) / (myLearn.size() + oLearn.size())));
            found.add(new Candidate(o, pct, a, b));
        }
        found.sort(Comparator.comparingInt(Candidate::pct).reversed().thenComparing(c -> c.user().getFullName()));
        List<StudentDto> dtos = mapper.students(found.stream().map(Candidate::user).toList());
        List<MatchDto> out = new ArrayList<>();
        for (int i = 0; i < found.size(); i++) out.add(new MatchDto(dtos.get(i), found.get(i).pct(), found.get(i).learn(), found.get(i).teach()));
        return out;
    }

    private Map<Long, Map<Long, Skill>> group(List<Map.Entry<Long, Skill>> rows) {
        Map<Long, Map<Long, Skill>> m = new HashMap<>();
        for (var e : rows) m.computeIfAbsent(e.getKey(), k -> new LinkedHashMap<>()).put(e.getValue().getId(), e.getValue());
        return m;
    }
}
