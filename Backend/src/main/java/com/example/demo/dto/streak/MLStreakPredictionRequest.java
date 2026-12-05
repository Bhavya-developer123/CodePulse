package com.example.demo.dto.streak;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;
import lombok.NoArgsConstructor;
@Data
@NoArgsConstructor
public class MLStreakPredictionRequest {
    @JsonProperty("active_days_last_7")
    private int activeDaysLast7;
    @JsonProperty("problems_last_7")
    private int problemsLast7;
    @JsonProperty("days_since_last_solve")
    private int daysSinceLastSolve;
    @JsonProperty("current_streak")
    private int currentStreak;
    @JsonProperty("avg_problems_per_day")
    private double avgProblemsPerDay;
}
