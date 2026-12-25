package com.jugal.airesume.entity;

import jakarta.persistence.*;
import java.util.*;

@Entity
public class MasterProfile {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String fullName, email, phone, location, linkedinUrl, githubUrl;
    @Column(length = 5000)
    private String professionalSummary;
    @ElementCollection(fetch = FetchType.EAGER)
    private List<String> skills = new ArrayList<>();
    @ElementCollection(fetch = FetchType.EAGER)
    private List<String> experience = new ArrayList<>();
    @ElementCollection(fetch = FetchType.EAGER)
    private List<String> projects = new ArrayList<>();
    @ElementCollection(fetch = FetchType.EAGER)
    private List<String> education = new ArrayList<>();

    public Long getId() {
        return id;
    }

    public void setId(Long v) {
        id = v;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String v) {
        fullName = v;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String v) {
        email = v;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String v) {
        phone = v;
    }

    public String getLocation() {
        return location;
    }

    public void setLocation(String v) {
        location = v;
    }

    public String getLinkedinUrl() {
        return linkedinUrl;
    }

    public void setLinkedinUrl(String v) {
        linkedinUrl = v;
    }

    public String getGithubUrl() {
        return githubUrl;
    }

    public void setGithubUrl(String v) {
        githubUrl = v;
    }

    public String getProfessionalSummary() {
        return professionalSummary;
    }

    public void setProfessionalSummary(String v) {
        professionalSummary = v;
    }

    public List<String> getSkills() {
        return skills;
    }

    public void setSkills(List<String> v) {
        skills = v;
    }

    public List<String> getExperience() {
        return experience;
    }

    public void setExperience(List<String> v) {
        experience = v;
    }

    public List<String> getProjects() {
        return projects;
    }

    public void setProjects(List<String> v) {
        projects = v;
    }

    public List<String> getEducation() {
        return education;
    }

    public void setEducation(List<String> v) {
        education = v;
    }
}