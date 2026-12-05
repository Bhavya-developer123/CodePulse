package com.example.demo.dto.recommendation;
import java.util.List;
import lombok.Data;
import lombok.NoArgsConstructor;
@Data
@NoArgsConstructor
public class RecommendationResponse {
    private List<String> recommendations;
    private String message;
}
