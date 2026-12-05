package com.example.demo.dto.recommendation;
import java.util.List;
import lombok.Data;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.NoArgsConstructor;
@Data
@NoArgsConstructor
public class WeakTopicResponse {
    @JsonProperty("weak_topics")
    private List<WeakTopicResult> weakTopics;
    private String message;
    @Data
    @NoArgsConstructor
    public static class WeakTopicResult {
        private String topic;
        private int solved;
        private String status;
    }
}
