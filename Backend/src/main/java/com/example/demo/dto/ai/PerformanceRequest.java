package com.example.demo.dto.ai;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;
import lombok.NoArgsConstructor;
@Data
@NoArgsConstructor
public class PerformanceRequest {
    @JsonProperty("total_solved")
    private int totalSolved;
    @JsonProperty("easy_count")
    private int easyCount;
    @JsonProperty("medium_count")
    private int mediumCount;
    @JsonProperty("hard_count")
    private int hardCount;
}
