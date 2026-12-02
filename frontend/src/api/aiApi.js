import apiClient from './apiClient';
const aiApi={
    getPerformanceScore:(data)=>
        apiClient.post("/api/v1/ai/performance-score", data),
    getWeakTopics: (data) =>
        apiClient.post("/api/v1/ai/weak-topics", data),
    getConsistency: (data) =>
        apiClient.post("/api/v1/ai/consistency", data),
    getStreakPrediction: (data) =>
        apiClient.post("/api/v1/ai/streak-prediction", data),
    getRecommendations: (data) =>
        apiClient.post("/api/v1/ai/recommendations", data),
    getWeeklyPrediction: (data) =>
        apiClient.post("/api/v1/ai/predict-next-week", data),
    getTopicRecommendations: (userId) =>
        apiClient.get(`/api/v1/ai/topic-recommendations/${userId}`),
    getMLStreakRisk: (data) =>
        apiClient.post("/api/v1/ai/ml-streak-risk", data)
};
export default aiApi;
