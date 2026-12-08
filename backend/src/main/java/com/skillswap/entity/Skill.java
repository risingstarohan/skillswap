package com.skillswap.entity;

import jakarta.persistence.*;

/** Skill catalogue entry. Table: skills. */
@Entity
@Table(name = "skills", uniqueConstraints = @UniqueConstraint(name = "uq_skill_name", columnNames = "name"),
        indexes = @Index(name = "idx_skill_category", columnList = "category"))
public class Skill extends BaseEntity {

    @Column(nullable = false, length = 100)
    private String name;

    @Column(nullable = false, length = 50)
    private String category;

    private String description;

    @Column(length = 50)
    private String icon;

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getIcon() { return icon; }
    public void setIcon(String icon) { this.icon = icon; }
}
