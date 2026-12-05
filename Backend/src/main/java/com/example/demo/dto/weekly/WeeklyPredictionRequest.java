package com.example.demo.dto.weekly;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;
import lombok.NoArgsConstructor;
@Data
@NoArgsConstructor
public class WeeklyPredictionRequest {
    @JsonProperty("problems_this_week")
    private int problemsThisWeek;
    @JsonProperty("problems_last_week")
    private int problemsLastWeek;
    @JsonProperty("active_days")
    private int activeDays;
}
