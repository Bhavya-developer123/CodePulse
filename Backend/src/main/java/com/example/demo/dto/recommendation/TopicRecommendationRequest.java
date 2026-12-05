
package com.example.demo.dto.recommendation;

import java.util.List;

import com.fasterxml.jackson.annotation.JsonProperty;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class TopicRecommendationRequest {

    @JsonProperty("user_id")
    private int userId;

    private List<TopicProblemDto> problems;
}
