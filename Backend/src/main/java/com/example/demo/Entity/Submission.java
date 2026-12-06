package com.example.demo.entity;
import java.time.LocalDateTime;
import jakarta.persistence.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.ToString;

@Entity
@Table(
    name = "submission",
    uniqueConstraints = {
        @UniqueConstraint(
            name = "uk_user_platform_submission",
            columnNames = {
                "user_id",
                "platform",
                "external_submission_id"
            }
        )
    },
    indexes = {
        @Index(
            name = "idx_submission_user_date",
            columnList = "user_id, submitted_at"
        ),
        @Index(
            name = "idx_submission_problem",
            columnList = "problem_id"
        )
    }
)
@Data
public class Submission {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // User who made the submission
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private User user;

    // Link to completed Problem, if applicable
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "problem_id")
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private Problem problem;

    // Platform details
    @Column(nullable = false, length = 30)
    private String platform;

    private String externalProblemId;

    @Column(name = "external_submission_id", length = 150)
    private String externalSubmissionId;

    // Problem details
    @Column(nullable = false)
    private String problemTitle;

    private String difficulty;

    private String topic;

    // Submission result
    @Column(nullable = false, length = 50)
    private String verdict;

    @Column(length = 100)
    private String rawVerdict;

    @Column(nullable = false)
    private boolean accepted;

    // Programming language
    private String language;

    // Performance details
    private Long runtimeMs;

    private Long memoryKb;

    // Attempt number, when reliably available
    private Integer attemptNumber;

    // Submission timestamp from the platform or capture time
    private LocalDateTime submittedAt;

    // When CodePulse stored this record
    @Column(nullable = false)
    private LocalDateTime createdAt;

    @PrePersist
    public void onCreate() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
    }
}
