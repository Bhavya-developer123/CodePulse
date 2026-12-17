package com.example.demo.dto.submission;

import java.time.LocalDateTime;
import lombok.Data;

@Data
public class SubmissionResponseDto {

    private Long id;
    private Integer problemId;
    private String platform;
    private String externalProblemId;
    private String externalSubmissionId;
    private String captureEventId;
    private String problemTitle;
    private String difficulty;
    private String topic;
    private String verdict;
    private String rawVerdict;
    private boolean accepted;
    private String language;
    private Long runtimeMs;
    private Long memoryKb;
    private Integer attemptNumber;
    private LocalDateTime submittedAt;
    private LocalDateTime createdAt;
}
