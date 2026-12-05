package com.example.demo.dto.ai;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;
import lombok.NoArgsConstructor;
@Data
@NoArgsConstructor
public class ConsistencyResponse {
    @JsonProperty("total_days")
    private int totalDays;
    @JsonProperty("active_days")
    private int activeDays;
    @JsonProperty("inactive_days")
    private int inactiveDays;
    @JsonProperty("consistency_percentage")
    private double consistencyPercentage;
    @JsonProperty("consistency_level")
    private String consistencyLevel;
}
