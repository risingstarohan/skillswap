package com.skillswap.dto;

import com.skillswap.dto.CommonDtos.SkillRef;
import com.skillswap.dto.StudentDtos.StudentDto;

import java.util.List;

public record MatchDto(StudentDto student, int matchPercentage, List<SkillRef> canLearnFromThem, List<SkillRef> canTeachThem) {}
