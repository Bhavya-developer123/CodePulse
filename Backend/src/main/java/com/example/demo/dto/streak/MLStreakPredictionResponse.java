package com.example.demo.dto.streak;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;
import lombok.NoArgsConstructor;
@Data
@NoArgsConstructor
public class MLStreakPredictionResponse {
    private int prediction;
    @JsonProperty("risk_level")
    private String riskLevel;
    @JsonProperty("risk_probability")
    private double riskProbability;
    private String model;
    private String note;
}
