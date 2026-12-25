package com.jugal.airesume.repository;

import com.jugal.airesume.entity.MasterProfile;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MasterProfileRepository extends JpaRepository<MasterProfile, Long> {
}