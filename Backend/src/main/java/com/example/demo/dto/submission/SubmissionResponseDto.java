
package com.example.demo.dto.submission;

import java.time.LocalDateTime;

import lombok.Data;

@Data
public class SubmissionResponseDto {

    private Long id;

    // Associated completed problem
    private Integer problemId;

    // Platform details
    private String platform;
    private String externalProblemId;
    private String externalSubmissionId;

    // Problem details
    private String problemTitle;
    private String difficulty;
    private String topic;

    // Submission result
    private String verdict;
    private String rawVerdict;
    private boolean accepted;

    // Programming language
    private String language;

    // Performance details
    private Long runtimeMs;
    private Long memoryKb;

    // Attempt details
    private Integer attemptNumber;

    // Timestamps
    private LocalDateTime submittedAt;
    private LocalDateTime createdAt;
}
