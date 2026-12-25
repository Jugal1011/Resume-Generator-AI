package com.jugal.airesume.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
public class GeneratedResume {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String companyName, jobTitle;
    @Column(length = 12000)
    private String jobDescription;
    @Column(columnDefinition = "TEXT")
    private String resumeJson;
    private Instant createdAt = Instant.now();

    public Long getId() {
        return id;
    }

    public void setId(Long v) {
        id = v;
    }

    public String getCompanyName() {
        return companyName;
    }

    public void setCompanyName(String v) {
        companyName = v;
    }

    public String getJobTitle() {
        return jobTitle;
    }

    public void setJobTitle(String v) {
        jobTitle = v;
    }

    public String getJobDescription() {
        return jobDescription;
    }

    public void setJobDescription(String v) {
        jobDescription = v;
    }

    public String getResumeJson() {
        return resumeJson;
    }

    public void setResumeJson(String v) {
        resumeJson = v;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Instant v) {
        createdAt = v;
    }
}