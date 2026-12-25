package com.jugal.airesume.controller;

import com.jugal.airesume.dto.JobRequest;
import com.jugal.airesume.entity.GeneratedResume;
import com.jugal.airesume.repository.GeneratedResumeRepository;
import com.jugal.airesume.service.ResumeWorkflowService;
import jakarta.validation.Valid;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/resumes")
public class ResumeController {
  private final ResumeWorkflowService workflow;
  private final GeneratedResumeRepository repo;

  public ResumeController(ResumeWorkflowService w, GeneratedResumeRepository r) {
    workflow = w;
    repo = r;
  }

  @PostMapping("/generate")
  public ResponseEntity<byte[]> generate(@Valid @RequestBody JobRequest request) {
    var result = workflow.generate(request);
    return ResponseEntity.ok()
        .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=tailored-resume-" + result.id() + ".pdf")
        .header("X-Resume-Id", result.id().toString()).contentType(MediaType.APPLICATION_PDF).body(result.pdf());
  }

  @GetMapping("/history")
  public List<GeneratedResume> history() {
    return repo.findAllByOrderByCreatedAtDesc();
  }
}