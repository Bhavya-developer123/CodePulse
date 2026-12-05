package com.example.demo.controller;
import java.util.Map;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import com.example.demo.dto.ai.*;

import com.example.demo.dto.recommendation.*;
import com.example.demo.service.AiService;

import com.example.demo.dto.streak.*;

import com.example.demo.dto.weekly.*;
@RestController
@RequestMapping("/api/v1/ai")
public class AiController {
    @Autowired
    private AiService aiService;
    @PostMapping("/test")
    public AiTestResponse testAi(
        @RequestBody AiTestRequest request
    ) {
        return aiService.testAi(request);
    }

    @PostMapping("/performance-score")
    public PerformanceResponse performanceScore(
        @RequestBody PerformanceRequest request
    ) {
        return aiService.getPerformanceScore(request);
    }

    @PostMapping("/weak-topics")
    public WeakTopicResponse weakTopics(
        @RequestBody WeakTopicRequest request
    ) {
        return aiService.getWeakTopics(request);
    }

    @PostMapping("/consistency")
    public ConsistencyResponse consistency(
        @RequestBody ConsistencyRequest request
    ) {
        return aiService.getConsistency(request);
    }

    @PostMapping("/streak-prediction")
    public MLStreakPredictionResponse streakPrediction(
        @RequestBody MLStreakPredictionRequest request
    ) {
        return aiService.getStreakPrediction(request);
    }

    @PostMapping("/recommendations")
    public RecommendationResponse recommendations(
        @RequestBody RecommendationRequest request
    ) {
        return aiService.getRecommendations(request);
    }

    @PostMapping("/predict-next-week")
    public WeeklyPredictionResponse weeklyPrediction(
        @RequestBody WeeklyPredictionRequest request
    ) {
        return aiService.getWeeklyPrediction(request);
    }

    @GetMapping("/topic-recommendations")
public Map<?, ?> topicRecommendations() {

    return aiService.getTopicRecommendations();
}

    @PostMapping("/ml-streak-risk")
    public MLStreakPredictionResponse mlStreakRisk(
        @RequestBody MLStreakPredictionRequest request
    ) {
        return aiService.getMLStreakRisk(request);
    }
}
