package com.example.demo.dto.weekly;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;
import lombok.NoArgsConstructor;
@Data
@NoArgsConstructor
public class WeeklyPredictionResponse {
    @JsonProperty("predicted_problems_next_week")
    private int predictedProblemsNextWeek;
    private String model;
    private String note;
}
