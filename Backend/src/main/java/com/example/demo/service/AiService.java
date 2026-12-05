
package com.example.demo.service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import com.example.demo.dto.ai.*;
import com.example.demo.dto.recommendation.*;
import com.example.demo.service.AiService;

import com.example.demo.dto.streak.*;

import com.example.demo.dto.weekly.*;

import com.example.demo.entity.Problem;

@Service
public class AiService {

    private final RestClient restClient;

    private final ProblemService problemService;

    public AiService(
        RestClient.Builder restClientBuilder,
        @Value("${ai.service.url}") String aiServiceUrl,
        ProblemService problemService
    ) {

        this.restClient = restClientBuilder
                .baseUrl(aiServiceUrl)
                .build();

        this.problemService = problemService;
    }


    // TEST AI
    public AiTestResponse testAi(AiTestRequest request) {

        return restClient.post()
                .uri("/ai/test")
                .body(request)
                .retrieve()
                .body(AiTestResponse.class);
    }


    // PERFORMANCE SCORE
    public PerformanceResponse getPerformanceScore(
        PerformanceRequest request
    ) {

        return restClient.post()
                .uri("/ai/performance-score")
                .body(request)
                .retrieve()
                .body(PerformanceResponse.class);
    }


    // WEAK TOPICS
    public WeakTopicResponse getWeakTopics(
        WeakTopicRequest request
    ) {

        return restClient.post()
                .uri("/ai/weak-topics")
                .body(request)
                .retrieve()
                .body(WeakTopicResponse.class);
    }


    // CONSISTENCY
    public ConsistencyResponse getConsistency(
        ConsistencyRequest request
    ) {

        return restClient.post()
                .uri("/ai/consistency")
                .body(request)
                .retrieve()
                .body(ConsistencyResponse.class);
    }


    // STREAK PREDICTION
    public MLStreakPredictionResponse getStreakPrediction(
        MLStreakPredictionRequest request
    ) {

        return restClient.post()
                .uri("/ai/streak-prediction")
                .body(request)
                .retrieve()
                .body(MLStreakPredictionResponse.class);
    }


    // GENERAL RECOMMENDATIONS
    public RecommendationResponse getRecommendations(
        RecommendationRequest request
    ) {

        return restClient.post()
                .uri("/ai/recommendations")
                .body(request)
                .retrieve()
                .body(RecommendationResponse.class);
    }


    // WEEKLY PREDICTION
    public WeeklyPredictionResponse getWeeklyPrediction(
        WeeklyPredictionRequest request
    ) {

        return restClient.post()
                .uri("/ai/predict-next-week")
                .body(request)
                .retrieve()
                .body(WeeklyPredictionResponse.class);
    }


    // DYNAMIC TOPIC RECOMMENDATIONS
    public Map<?, ?> getTopicRecommendations(int userId) {

        // 1. Fetch user's problems from MySQL
        List<Problem> userProblems =
                problemService.getByUserId(userId);

        // 2. Convert Problem entities into DTOs
        List<TopicProblemDto> problemDtos =
                new ArrayList<>();

        for (Problem problem : userProblems) {

            // Skip records without topic or difficulty
            if (problem.getTopic() == null ||
                problem.getDifficulty() == null) {

                continue;
            }

            TopicProblemDto dto = new TopicProblemDto(
                    problem.getTitle(),
                    problem.getTopic(),
                    problem.getDifficulty()
            );

            problemDtos.add(dto);
        }

        // 3. Create request for FastAPI
        TopicRecommendationRequest request =
                new TopicRecommendationRequest(
                        userId,
                        problemDtos
                );

        // 4. Send actual problem data to FastAPI
        return restClient.post()
                .uri("/ai/topic-recommendations")
                .body(request)
                .retrieve()
                .body(Map.class);
    }


    // ML STREAK RISK
    public MLStreakPredictionResponse getMLStreakRisk(
        MLStreakPredictionRequest request
    ) {

        return restClient.post()
                .uri("/ai/ml-streak-risk")
                .body(request)
                .retrieve()
                .body(MLStreakPredictionResponse.class);
    }
    // DYNAMIC TOPIC RECOMMENDATIONS
public Map<?, ?> getTopicRecommendations() {

    // 1. Get the authenticated user's ID
    int userId = problemService.getLoggedInUserId();

    // 2. Fetch only the authenticated user's problems
    List<Problem> userProblems =
            problemService.getLoggedInUserProblems();

    // 3. Convert Problem entities into DTOs
    List<TopicProblemDto> problemDtos =
            new ArrayList<>();

    for (Problem problem : userProblems) {

        if (problem.getTopic() == null ||
            problem.getDifficulty() == null) {
            continue;
        }

        TopicProblemDto dto = new TopicProblemDto(
                problem.getTitle(),
                problem.getTopic(),
                problem.getDifficulty()
        );

        problemDtos.add(dto);
    }

    // 4. Create FastAPI request
    TopicRecommendationRequest request =
            new TopicRecommendationRequest(
                    userId,
                    problemDtos
            );

    // 5. Send the user's actual data to FastAPI
    return restClient.post()
            .uri("/ai/topic-recommendations")
            .body(request)
            .retrieve()
            .body(Map.class);
}
}
