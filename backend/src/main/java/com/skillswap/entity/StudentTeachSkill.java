package com.skillswap.entity;

import jakarta.persistence.*;

/** A skill a student can teach (with level). Table: student_teach_skills (student_id references users.id). */
@Entity
@Table(name = "student_teach_skills", uniqueConstraints = @UniqueConstraint(name = "uq_teach", columnNames = {"student_id", "skill_id"}))
public class StudentTeachSkill extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "student_id", nullable = false)
    private User student;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "skill_id", nullable = false)
    private Skill skill;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private SkillLevel level = SkillLevel.INTERMEDIATE;

    public User getStudent() { return student; }
    public void setStudent(User student) { this.student = student; }
    public Skill getSkill() { return skill; }
    public void setSkill(Skill skill) { this.skill = skill; }
    public SkillLevel getLevel() { return level; }
    public void setLevel(SkillLevel level) { this.level = level; }
}
