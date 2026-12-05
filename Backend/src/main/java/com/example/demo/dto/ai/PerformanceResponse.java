package com.example.demo.dto.ai;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;
import lombok.NoArgsConstructor;
@Data
@NoArgsConstructor
public class PerformanceResponse {
    private double score;
    private String level;
    @JsonProperty("total_solved")
    private int totalSolved;
    @JsonProperty("progress_score")
    private double progressScore;
    @JsonProperty("difficulty_score")
    private double difficultyScore;
}
