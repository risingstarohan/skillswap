package com.skillswap.repository;

import com.skillswap.entity.StudentTeachSkill;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;

public interface StudentTeachSkillRepository extends JpaRepository<StudentTeachSkill, Long> {

    @EntityGraph(attributePaths = "skill")
    List<StudentTeachSkill> findByStudentIdOrderByIdAsc(Long studentId);

    @EntityGraph(attributePaths = "skill")
    List<StudentTeachSkill> findByStudentIdIn(Collection<Long> studentIds);

    @EntityGraph(attributePaths = {"student", "student.profile", "skill"})
    List<StudentTeachSkill> findBySkillId(Long skillId);

    boolean existsByStudentIdAndSkillId(Long studentId, Long skillId);

    long countByStudentId(Long studentId);

    @Query("select t.skill.id, count(t) from StudentTeachSkill t group by t.skill.id")
    List<Object[]> countTeachersPerSkill();

    @Modifying
    @Query("delete from StudentTeachSkill t where t.skill.id = :skillId")
    void deleteBySkillId(@Param("skillId") Long skillId);
}
