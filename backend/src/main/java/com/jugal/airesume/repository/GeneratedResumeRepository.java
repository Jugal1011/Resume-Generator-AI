package com.jugal.airesume.repository;

import com.jugal.airesume.entity.GeneratedResume;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface GeneratedResumeRepository extends JpaRepository<GeneratedResume, Long> {
    List<GeneratedResume> findAllByOrderByCreatedAtDesc();
}