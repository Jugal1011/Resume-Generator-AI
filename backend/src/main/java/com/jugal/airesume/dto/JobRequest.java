package com.jugal.airesume.dto;

import jakarta.validation.constraints.NotBlank;

public record JobRequest(String companyName, @NotBlank String jobTitle, @NotBlank String jobDescription) {
}