package com.jugal.airesume.dto;

import java.util.List;

public record JobAnalysis(String jobTitle, List<String> requiredSkills, List<String> preferredSkills,
        List<String> responsibilities, List<String> experienceRequirements, List<String> keywords,
        String seniorityLevel) {
}