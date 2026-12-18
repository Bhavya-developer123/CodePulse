package com.example.demo.service;

import java.time.LocalDateTime;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.example.demo.dto.submission.SubmissionRequestDto;
import com.example.demo.dto.submission.SubmissionResponseDto;
import com.example.demo.entity.Problem;
import com.example.demo.entity.Submission;
import com.example.demo.entity.User;
import com.example.demo.repository.ProblemRepository;
import com.example.demo.repository.SubmissionRepository;
import com.example.demo.repository.UserRepository;

@Service
public class SubmissionService {

    @Autowired
    private SubmissionRepository submissionRepository;

    @Autowired
    private ProblemRepository problemRepository;

    @Autowired
    private UserRepository userRepository;

    // GET LOGGED-IN USER
    private User getLoggedInUser() {
        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null ||
                !authentication.isAuthenticated() ||
                "anonymousUser".equals(authentication.getName())) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "User is not authenticated"
            );
        }

        String email = authentication.getName();

        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found"
                ));
    }

    // ADD SUBMISSION
    @Transactional
    public SubmissionResponseDto addSubmission(SubmissionRequestDto dto) {
        User user = getLoggedInUser();

        String platform = requireNormalizedText(dto.getPlatform(), "Platform is required")
                .toUpperCase();
        String problemTitle = requireNormalizedText(dto.getProblemTitle(), "Problem title is required");
        String rawInputVerdict = requireNormalizedText(dto.getVerdict(), "Verdict is required");

        String externalSubmissionId = normalizeOptional(dto.getExternalSubmissionId());
        String captureEventId = normalizeOptional(dto.getCaptureEventId());

        // Check CodePulse's stable event ID first for safe retries.
        if (captureEventId != null &&
                submissionRepository.existsByUser_IdAndPlatformIgnoreCaseAndCaptureEventId(
                        user.getId(), platform, captureEventId)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Submission already exists"
            );
        }

        // Deduplicate using the platform's own submission ID when available.
        if (externalSubmissionId != null &&
                submissionRepository.existsByUser_IdAndPlatformIgnoreCaseAndExternalSubmissionId(
                        user.getId(), platform, externalSubmissionId)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Submission already exists"
            );
        }

        String verdict = normalizeVerdict(rawInputVerdict);
        boolean accepted = "ACCEPTED".equals(verdict);

        String rawVerdict = normalizeOptional(dto.getRawVerdict());
        if (rawVerdict == null) {
            rawVerdict = rawInputVerdict;
        }

        LocalDateTime submittedAt = dto.getSubmittedAt() != null
                ? dto.getSubmittedAt()
                : LocalDateTime.now();

        Submission submission = new Submission();
        submission.setUser(user);
        submission.setPlatform(platform);
        submission.setExternalProblemId(normalizeOptional(dto.getExternalProblemId()));
        submission.setExternalSubmissionId(externalSubmissionId);
        submission.setCaptureEventId(captureEventId);
        submission.setProblemTitle(problemTitle);
        submission.setDifficulty(normalizeOptional(dto.getDifficulty()));
        submission.setTopic(normalizeOptional(dto.getTopic()));
        submission.setVerdict(verdict);
        submission.setRawVerdict(rawVerdict);
        submission.setAccepted(accepted);
        submission.setLanguage(normalizeOptional(dto.getLanguage()));
        submission.setRuntimeMs(dto.getRuntimeMs());
        submission.setMemoryKb(dto.getMemoryKb());
        submission.setAttemptNumber(dto.getAttemptNumber());
        submission.setSubmittedAt(submittedAt);

        // Find or create a Problem record for EVERY submission.
        Optional<Problem> existingProblem =
                problemRepository.findByUser_IdAndTitleIgnoreCaseAndPlatformIgnoreCase(
                        user.getId(),
                        problemTitle,
                        platform
                );

        Problem problem;
        if (existingProblem.isPresent()) {
            problem = existingProblem.get();

            if (accepted && problem.getSolvedDate() == null) {
                problem.setSolvedDate(submittedAt.toLocalDate());
            }
            if (problem.getDifficulty() == null && submission.getDifficulty() != null) {
                problem.setDifficulty(submission.getDifficulty());
            }
            if (problem.getTopic() == null && submission.getTopic() != null) {
                problem.setTopic(submission.getTopic());
            }

            problem = problemRepository.save(problem);
        } else {
            problem = new Problem();
            problem.setUser(user);
            problem.setTitle(problemTitle);
            problem.setDifficulty(submission.getDifficulty());
            problem.setTopic(submission.getTopic());
            problem.setPlatform(platform);
            problem.setSolvedDate(accepted ? submittedAt.toLocalDate() : null);

            problem = problemRepository.save(problem);
        }

        submission.setProblem(problem);

        try {
            Submission saved = submissionRepository.save(submission);
            return convertToResponse(saved);
        } catch (DataIntegrityViolationException ex) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Submission already exists"
            );
        }
    }

    // NORMALIZE VERDICT
    private String normalizeVerdict(String rawVerdict) {
        String verdict = rawVerdict
                .trim()
                .toUpperCase()
                .replace(' ', '_')
                .replace('-', '_');

        switch (verdict) {
            case "ACCEPTED":
            case "AC":
            case "PASSED":
            case "SUCCESS":
                return "ACCEPTED";

            case "WRONG_ANSWER":
            case "WA":
                return "WRONG_ANSWER";

            case "TIME_LIMIT_EXCEEDED":
            case "TLE":
                return "TIME_LIMIT_EXCEEDED";

            case "RUNTIME_ERROR":
            case "RE":
                return "RUNTIME_ERROR";

            case "COMPILATION_ERROR":
            case "COMPILE_ERROR":
            case "CE":
                return "COMPILATION_ERROR";

            case "MEMORY_LIMIT_EXCEEDED":
            case "MLE":
                return "MEMORY_LIMIT_EXCEEDED";

            case "OUTPUT_LIMIT_EXCEEDED":
            case "OLE":
                return "OUTPUT_LIMIT_EXCEEDED";

            case "PARTIALLY_ACCEPTED":
            case "PARTIAL_ACCEPTED":
            case "PARTIAL":
                return "PARTIALLY_ACCEPTED";

            case "INTERNAL_ERROR":
            case "OUTPUT_FORMAT_ERROR":
            case "SEGMENTATION_FAULT":
            case "NON_ZERO_EXIT_CODE":
                return "OTHER";

            default:
                return "OTHER";
        }
    }

    private String requireNormalizedText(String value, String message) {
        String normalized = normalizeOptional(value);
        if (normalized == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, message);
        }
        return normalized;
    }

    private String normalizeOptional(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        return value.trim();
    }

    // GET MY SUBMISSIONS
    @Transactional(readOnly = true)
    public Page<SubmissionResponseDto> getMySubmissions(
            int page,
            int size,
            String platform) {
        if (page < 0 || size < 1 || size > 100) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid pagination values"
            );
        }

        User user = getLoggedInUser();
        Pageable pageable = PageRequest.of(page, size);

        Page<Submission> submissions = (platform != null && !platform.isBlank())
                ? submissionRepository.findByUser_IdAndPlatformIgnoreCaseOrderBySubmittedAtDesc(
                        user.getId(),
                        platform.trim(),
                        pageable
                )
                : submissionRepository.findByUser_IdOrderBySubmittedAtDesc(
                        user.getId(),
                        pageable
                );

        return submissions.map(this::convertToResponse);
    }

    // GET SUBMISSION BY ID
    @Transactional(readOnly = true)
    public SubmissionResponseDto getMySubmission(Long id) {
        User user = getLoggedInUser();

        Submission submission = submissionRepository.findByIdAndUser_Id(id, user.getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Submission not found"
                ));

        return convertToResponse(submission);
    }

    // CONVERT ENTITY TO RESPONSE DTO
    private SubmissionResponseDto convertToResponse(Submission submission) {
        SubmissionResponseDto dto = new SubmissionResponseDto();

        dto.setId(submission.getId());
        if (submission.getProblem() != null) {
            dto.setProblemId(submission.getProblem().getId());
        }
        dto.setPlatform(submission.getPlatform());
        dto.setExternalProblemId(submission.getExternalProblemId());
        dto.setExternalSubmissionId(submission.getExternalSubmissionId());
        dto.setCaptureEventId(submission.getCaptureEventId());
        dto.setProblemTitle(submission.getProblemTitle());
        dto.setDifficulty(submission.getDifficulty());
        dto.setTopic(submission.getTopic());
        dto.setVerdict(submission.getVerdict());
        dto.setRawVerdict(submission.getRawVerdict());
        dto.setAccepted(submission.isAccepted());
        dto.setLanguage(submission.getLanguage());
        dto.setRuntimeMs(submission.getRuntimeMs());
        dto.setMemoryKb(submission.getMemoryKb());
        dto.setAttemptNumber(submission.getAttemptNumber());
        dto.setSubmittedAt(submission.getSubmittedAt());
        dto.setCreatedAt(submission.getCreatedAt());

        return dto;
    }
}