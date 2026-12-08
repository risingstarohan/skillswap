package com.skillswap.entity;

import jakarta.persistence.*;

/** A skill a student wants to learn (with priority). Table: student_learn_skills. */
@Entity
@Table(name = "student_learn_skills", uniqueConstraints = @UniqueConstraint(name = "uq_learn", columnNames = {"student_id", "skill_id"}))
public class StudentLearnSkill extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "student_id", nullable = false)
    private User student;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "skill_id", nullable = false)
    private Skill skill;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Priority priority = Priority.MEDIUM;

    public User getStudent() { return student; }
    public void setStudent(User student) { this.student = student; }
    public Skill getSkill() { return skill; }
    public void setSkill(Skill skill) { this.skill = skill; }
    public Priority getPriority() { return priority; }
    public void setPriority(Priority priority) { this.priority = priority; }
}
