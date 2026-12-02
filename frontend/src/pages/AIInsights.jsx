import { useState } from "react";
import aiApi from "../api/aiApi";
const initialRequests = {
    performance: {
        total_solved: 10,
        easy_count: 5,
        medium_count: 3,
        hard_count: 2
    },
    weakTopics: {
        topics: [
            { topic: "Arrays", solved: 2 },
            { topic: "Graphs", solved: 8 }
        ]
    },
    consistency: {
        daily_activity: [1, 1, 0, 1, 1, 0, 1]
    },
    streak: {
        active_days_last_7: 5,
        problems_last_7: 12,
        days_since_last_solve: 1,
        current_streak: 5,
        avg_problems_per_day: 2.4
    },
    recommendations: {
        performance_score: 65,
        weak_topics: ["Arrays"],
        consecutive_inactive_days: 1,
        total_solved: 10
    },
    weekly: {
        problems_this_week: 12,
        problems_last_week: 10,
        active_days: 5
    },
    topicRecommendations: {
        userId: 1
    },
    mlStreak: {
        active_days_last_7: 5,
        problems_last_7: 12,
        days_since_last_solve: 1,
        current_streak: 5,
        avg_problems_per_day: 2.4
    }
};

const endpoints = [
    {
        key: "performance",
        title: "Performance Score",
        description: "Calculate your coding performance."
    },
    {
        key: "weakTopics",
        title: "Weak Topic Detection",
        description: "Find topics that need more practice."
    },
    {
        key: "consistency",
        title: "Consistency Analysis",
        description: "Analyze your daily coding activity."
    },
    {
        key: "streak",
        title: "Streak Prediction",
        description: "Predict your streak risk."
    },
    {
        key: "recommendations",
        title: "AI Recommendations",
        description: "Generate personalized coding suggestions."
    },
    {
        key: "weekly",
        title: "Weekly Prediction",
        description: "Predict next week's problem count."
    },
    {
        key: "topicRecommendations",
        title: "ML Topic Recommendations",
        description: "Get personalized ML-9 topic recommendations."
    },
    {
        key: "mlStreak",
        title: "ML Streak Risk",
        description: "Run the Random Forest streak-risk model."
    }
];

function AIInsights() {

    const [requests, setRequests] = useState(
        Object.fromEntries(
            Object.entries(initialRequests).map(
                ([key, value]) => [key, JSON.stringify(value, null, 2)]
            )
        )
    );

    const [results, setResults] = useState({});
    const [loading, setLoading] = useState("");

    const apiActions = {
        performance: (data) => aiApi.getPerformanceScore(data),
        weakTopics: (data) => aiApi.getWeakTopics(data),
        consistency: (data) => aiApi.getConsistency(data),
        streak: (data) => aiApi.getStreakPrediction(data),
        recommendations: (data) => aiApi.getRecommendations(data),
        weekly: (data) => aiApi.getWeeklyPrediction(data),
        topicRecommendations: (data) =>
            aiApi.getTopicRecommendations(data.userId),
        mlStreak: (data) => aiApi.getMLStreakRisk(data)
    };

    const handleChange = (key, value) => {
        setRequests((previous) => ({
            ...previous,
            [key]: value
        }));
    };

    const handleRun = async (key) => {

        try {
            setLoading(key);

            const requestData = JSON.parse(requests[key]);

            const response = await apiActions[key](requestData);

            setResults((previous) => ({
                ...previous,
                [key]: {
                    success: true,
                    data: response.data
                }
            }));

        } catch (error) {

            setResults((previous) => ({
                ...previous,
                [key]: {
                    success: false,
                    data:
                        error.response?.data ||
                        error.message ||
                        "Something went wrong"
                }
            }));

        } finally {
            setLoading("");
        }
    };

    return (
        <div style={{ padding: "25px" }}>

            <h1>CodePulse AI Insights</h1>

            <p>
                Analyze your coding performance using
                Machine Learning and AI.
            </p>

            <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
                gap: "20px"
            }}>

                {endpoints.map((endpoint) => (

                    <div
                        key={endpoint.key}
                        style={{
                            padding: "20px",
                            border: "1px solid #ddd",
                            borderRadius: "12px"
                        }}
                    >

                        <h3>{endpoint.title}</h3>

                        <p>{endpoint.description}</p>

                        <textarea
                            value={requests[endpoint.key]}
                            onChange={(e) =>
                                handleChange(
                                    endpoint.key,
                                    e.target.value
                                )
                            }
                            rows={7}
                            style={{
                                width: "100%",
                                padding: "10px",
                                boxSizing: "border-box",
                                borderRadius: "8px"
                            }}
                        />

                        <button
                            onClick={() => handleRun(endpoint.key)}
                            disabled={loading === endpoint.key}
                            style={{
                                marginTop: "12px",
                                padding: "10px 18px",
                                cursor: "pointer"
                            }}
                        >
                            {loading === endpoint.key
                                ? "Analyzing..."
                                : "Run Analysis"}
                        </button>

                        {results[endpoint.key] && (

                            <div style={{ marginTop: "15px" }}>

                                <h4>
                                    {results[endpoint.key].success
                                        ? "Analysis Result"
                                        : "Error"}
                                </h4>

                                <pre style={{
                                    whiteSpace: "pre-wrap",
                                    overflowWrap: "anywhere",
                                    background: "#f3f4f6",
                                    padding: "12px",
                                    borderRadius: "8px"
                                }}>
                                    {JSON.stringify(
                                        results[endpoint.key].data,
                                        null,
                                        2
                                    )}
                                </pre>

                            </div>
                        )}

                    </div>

                ))}

            </div>

        </div>
    );
}

export default AIInsights;
