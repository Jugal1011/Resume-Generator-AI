package com.jugal.airesume.dto;

import java.util.List;

public record TailoredResume(String fullName, String email, String phone, String location, String linkedinUrl,
        String githubUrl, String professionalTitle, String professionalSummary, List<String> technicalSkills,
        List<String> experience, List<String> projects, List<String> education, List<String> certifications) {
}