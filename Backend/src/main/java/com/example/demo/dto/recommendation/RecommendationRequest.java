package com.example.demo.dto.recommendation;
import java.util.List;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;
import lombok.NoArgsConstructor;
@Data
@NoArgsConstructor
public class RecommendationRequest {
    @JsonProperty("performance_score")
    private double performanceScore;
    @JsonProperty("weak_topics")
    private List<String> weakTopics;
    @JsonProperty("consecutive_inactive_days")
    private int consecutiveInactiveDays;
    @JsonProperty("total_solved")
    private int totalSolved;
}
