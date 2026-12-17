package com.example.demo.repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import com.example.demo.entity.Submission;

public interface SubmissionRepository extends JpaRepository<Submission, Long> {

    Optional<Submission> findByUser_IdAndPlatformIgnoreCaseAndExternalSubmissionId(
            int userId, String platform, String externalSubmissionId);

    boolean existsByUser_IdAndPlatformIgnoreCaseAndExternalSubmissionId(
            int userId, String platform, String externalSubmissionId);

    boolean existsByUser_IdAndPlatformIgnoreCaseAndCaptureEventId(
            int userId, String platform, String captureEventId);

    List<Submission> findByUser_IdOrderBySubmittedAtDesc(int userId);

    Page<Submission> findByUser_IdOrderBySubmittedAtDesc(int userId, Pageable pageable);

    Page<Submission> findByUser_IdAndPlatformIgnoreCaseOrderBySubmittedAtDesc(
            int userId, String platform, Pageable pageable);

    Page<Submission> findByUser_IdAndSubmittedAtBetweenOrderBySubmittedAtDesc(
            int userId, LocalDateTime startDate, LocalDateTime endDate, Pageable pageable);

    Optional<Submission> findByIdAndUser_Id(Long id, int userId);

    List<Submission> findByProblem_IdOrderBySubmittedAtDesc(int problemId);

    long countByUser_Id(int userId);
    long countByUser_IdAndAcceptedTrue(int userId);
    long countByUser_IdAndAcceptedFalse(int userId);
}
