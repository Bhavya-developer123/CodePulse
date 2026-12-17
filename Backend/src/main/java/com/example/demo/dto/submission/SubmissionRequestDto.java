
package com.example.demo.dto.submission;

import java.time.LocalDateTime;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

import lombok.Data;

@Data
public class SubmissionRequestDto {

    // Platform details
    @NotBlank(message = "Platform is required")
    @Pattern(
        regexp = "(?i)^(LEETCODE|CODECHEF|HACKERRANK)$",
        message = "Platform must be LEETCODE, CODECHEF or HACKERRANK"
    )
    private String platform;

    @Size(max = 150, message = "External problem ID cannot exceed 150 characters")
    private String externalProblemId;

    @Size(max = 150, message = "External submission ID cannot exceed 150 characters")
    private String externalSubmissionId;

    // Problem details
    @NotBlank(message = "Problem title is required")
    @Size(max = 255, message = "Problem title cannot exceed 255 characters")
    private String problemTitle;

    @Size(max = 30, message = "Difficulty cannot exceed 30 characters")
    private String difficulty;

    @Size(max = 100, message = "Topic cannot exceed 100 characters")
    private String topic;

    // Submission result
    @NotBlank(message = "Verdict is required")
    @Size(max = 50, message = "Verdict cannot exceed 50 characters")
    private String verdict;

    @Size(max = 100, message = "Raw verdict cannot exceed 100 characters")
    private String rawVerdict;

    // Programming language
    @Size(max = 100, message = "Language cannot exceed 100 characters")
    private String language;

    // Performance details
    @PositiveOrZero(message = "Runtime cannot be negative")
    private Long runtimeMs;

    @PositiveOrZero(message = "Memory cannot be negative")
    private Long memoryKb;

    // Attempt number, when reliably available
    @Positive(message = "Attempt number must be greater than zero")
    private Integer attemptNumber;

    // Submission timestamp
    private LocalDateTime submittedAt;
}
