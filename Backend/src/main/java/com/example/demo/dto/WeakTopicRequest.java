package com.example.demo.dto;
import java.util.List;
import lombok.Data;
import lombok.NoArgsConstructor;
@Data
@NoArgsConstructor
public class WeakTopicRequest {
    private List<TopicStat> topics;
    @Data
    @NoArgsConstructor
    public static class TopicStat {
        private String topic;
        private int solved;
    }
}
