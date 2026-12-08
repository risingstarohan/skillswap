package com.skillswap.repository;

import com.skillswap.entity.StudentLearnSkill;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;

public interface StudentLearnSkillRepository extends JpaRepository<StudentLearnSkill, Long> {

    @EntityGraph(attributePaths = "skill")
    List<StudentLearnSkill> findByStudentIdOrderByIdAsc(Long studentId);

    @EntityGraph(attributePaths = "skill")
    List<StudentLearnSkill> findByStudentIdIn(Collection<Long> studentIds);

    @EntityGraph(attributePaths = {"student", "student.profile", "skill"})
    List<StudentLearnSkill> findBySkillId(Long skillId);

    boolean existsByStudentIdAndSkillId(Long studentId, Long skillId);

    long countByStudentId(Long studentId);

    @Modifying
    @Query("delete from StudentLearnSkill t where t.skill.id = :skillId")
    void deleteBySkillId(@Param("skillId") Long skillId);
}
