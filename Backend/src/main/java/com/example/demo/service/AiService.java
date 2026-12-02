package com.example.demo.service;
import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import com.example.demo.dto.*;
@Service
public class AiService {
    private final RestClient restClient;
    public AiService(
        RestClient.Builder restClientBuilder,
        @Value("${ai.service.url}") String aiServiceUrl
    ) {
        this.restClient = restClientBuilder
                .baseUrl(aiServiceUrl)
                .build();
    }

    public AiTestResponse testAi(AiTestRequest request) {

        return restClient.post()
                .uri("/ai/test")
                .body(request)
                .retrieve()
                .body(AiTestResponse.class);
    }

    public PerformanceResponse getPerformanceScore(
        PerformanceRequest request
    ) {
        return restClient.post()
                .uri("/ai/performance-score")
                .body(request)
                .retrieve()
                .body(PerformanceResponse.class);
    }

    public WeakTopicResponse getWeakTopics(
        WeakTopicRequest request
    ) {
        return restClient.post()
                .uri("/ai/weak-topics")
                .body(request)
                .retrieve()
                .body(WeakTopicResponse.class);
    }

    public ConsistencyResponse getConsistency(
        ConsistencyRequest request
    ) {
        return restClient.post()
                .uri("/ai/consistency")
                .body(request)
                .retrieve()
                .body(ConsistencyResponse.class);
    }

    public MLStreakPredictionResponse getStreakPrediction(
        MLStreakPredictionRequest request
    ) {
        return restClient.post()
                .uri("/ai/streak-prediction")
                .body(request)
                .retrieve()
                .body(MLStreakPredictionResponse.class);
    }

    public RecommendationResponse getRecommendations(
        RecommendationRequest request
    ) {
        return restClient.post()
                .uri("/ai/recommendations")
                .body(request)
                .retrieve()
                .body(RecommendationResponse.class);
    }

    public WeeklyPredictionResponse getWeeklyPrediction(
        WeeklyPredictionRequest request
    ) {
        return restClient.post()
                .uri("/ai/predict-next-week")
                .body(request)
                .retrieve()
                .body(WeeklyPredictionResponse.class);
    }

    public Map<?, ?> getTopicRecommendations(int userId) {

        return restClient.get()
                .uri("/ai/topic-recommendations/{user_id}", userId)
                .retrieve()
                .body(Map.class);
    }

    public MLStreakPredictionResponse getMLStreakRisk(
        MLStreakPredictionRequest request
    ) {
        return restClient.post()
                .uri("/ai/ml-streak-risk")
                .body(request)
                .retrieve()
                .body(MLStreakPredictionResponse.class);
    }
}
