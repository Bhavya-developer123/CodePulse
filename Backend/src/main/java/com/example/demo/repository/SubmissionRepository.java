package com.example.demo.repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import com.example.demo.entity.Submission;

public interface SubmissionRepository
        extends JpaRepository<Submission, Long> {

    // Find a submission using its platform submission ID
    Optional<Submission> findByUser_IdAndPlatformIgnoreCaseAndExternalSubmissionId(
            int userId,
            String platform,
            String externalSubmissionId
    );

    // Check whether a submission already exists
    boolean existsByUser_IdAndPlatformIgnoreCaseAndExternalSubmissionId(
            int userId,
            String platform,
            String externalSubmissionId
    );

    // Find all submissions belonging to a user
    List<Submission> findByUser_IdOrderBySubmittedAtDesc(int userId);

    // Find paginated submission history
    Page<Submission> findByUser_IdOrderBySubmittedAtDesc(
            int userId,
            Pageable pageable
    );

    // Find submissions belonging to a particular platform
    Page<Submission> findByUser_IdAndPlatformIgnoreCaseOrderBySubmittedAtDesc(
            int userId,
            String platform,
            Pageable pageable
    );

    // Find submissions within a date range
    Page<Submission> findByUser_IdAndSubmittedAtBetweenOrderBySubmittedAtDesc(
            int userId,
            LocalDateTime startDate,
            LocalDateTime endDate,
            Pageable pageable
    );

    // Find a submission belonging to a particular user
    Optional<Submission> findByIdAndUser_Id(Long id, int userId);

    // Find submissions associated with a completed problem
    List<Submission> findByProblem_IdOrderBySubmittedAtDesc(int problemId);

    // Count total submissions made by a user
    long countByUser_Id(int userId);

    // Count accepted submissions
    long countByUser_IdAndAcceptedTrue(int userId);

    // Count unsuccessful submissions
    long countByUser_IdAndAcceptedFalse(int userId);
}
