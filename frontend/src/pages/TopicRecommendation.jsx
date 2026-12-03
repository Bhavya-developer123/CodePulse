
import { useEffect, useState } from "react";
import aiApi from "../api/aiApi";
import "./TopicRecommendation.css";

function TopicRecommendations() {

    const [recommendations, setRecommendations] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {

        const fetchRecommendations = async () => {

            try {
                setLoading(true);
                setError("");

                const response = await aiApi.getTopicRecommendations();

                console.log("Topic Recommendations:", response.data);

                setRecommendations(response.data);

            } catch (err) {

                console.error("AI Recommendation Error:", err);

                setError(
                    err.response?.data?.message ||
                    "Failed to load topic recommendations."
                );

            } finally {
                setLoading(false);
            }
        };

        fetchRecommendations();

    }, []);

    // Loading UI
    if (loading) {
        return (
            <div className="topic-page">
                <div className="topic-loading">
                    <div className="topic-loader"></div>
                    <h2>Analyzing Your Coding Performance</h2>
                    <p>Our AI is studying your solved problems...</p>
                </div>
            </div>
        );
    }

    // Error UI
    if (error) {
        return (
            <div className="topic-page">
                <div className="topic-error">
                    <div className="topic-error-icon">!</div>
                    <h2>Unable to Load Recommendations</h2>
                    <p>{error}</p>

                    <button onClick={() => window.location.reload()}>
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    const topics = recommendations?.recommendations || [];

    const totalTopics = topics.length;

    const solvedTopics = topics.filter(
        (topic) => Number(topic.solved) > 0
    ).length;

    const weeklyTarget = topics.reduce(
        (total, topic) => total + (Number(topic.weekly_problems) || 0),
        0
    );

    const getStatusClass = (status) => {

        const value = (status || "").toLowerCase();

        if (value.includes("need more")) return "status-practice";
        if (value.includes("good") || value.includes("strong")) return "status-good";
        if (value.includes("improve")) return "status-improve";

        return "status-default";
    };

    const getTopicIcon = (topic) => {

        const icons = {
            dp: "🧩",
            linkedlist: "🔗",
            "sliding window": "🪟",
            array: "📊",
            string: "🔤",
            tree: "🌳",
            graph: "🕸️",
            greedy: "🎯",
            stack: "📚",
            queue: "📥",
            hashmap: "🗂️",
            binarysearch: "🔍"
        };

        return icons[(topic || "").toLowerCase()] || "💡";
    };

    return (
        <div className="topic-page">

            {/* Page Header */}
            <div className="topic-header">
                <div>
                    <span className="topic-eyebrow">
                        <span>✦</span> AI POWERED INSIGHTS
                    </span>

                    <h1>AI Topic Recommendations</h1>

                    <p>
                        Personalized recommendations based on your coding history.
                    </p>
                </div>

                <div className="topic-header-icon">
                    ✨
                </div>
            </div>

            {/* Summary Cards */}
            <div className="topic-stats">

                <div className="topic-stat-card">
                    <div className="topic-stat-icon purple-icon">
                        <span>📚</span>
                    </div>

                    <div>
                        <p>Topics Tracked</p>
                        <h2>{totalTopics}</h2>
                        <span>Analyzed by AI</span>
                    </div>
                </div>

                <div className="topic-stat-card">
                    <div className="topic-stat-icon green-icon">
                        <span>✓</span>
                    </div>

                    <div>
                        <p>Topics Practiced</p>
                        <h2>{solvedTopics}</h2>
                        <span>With solved problems</span>
                    </div>
                </div>

                <div className="topic-stat-card">
                    <div className="topic-stat-icon orange-icon">
                        <span>🎯</span>
                    </div>

                    <div>
                        <p>Weekly Problem Target</p>
                        <h2>{weeklyTarget}</h2>
                        <span>Recommended problems</span>
                    </div>
                </div>

            </div>

            {/* Recommendation Section */}
            <div className="topic-section-header">

                <div>
                    <h2>Recommended Topics</h2>
                    <p>Focus on these topics to improve your coding performance.</p>
                </div>

                <span className="topic-count">
                    {totalTopics} Topics
                </span>

            </div>

            {/* Recommendation Cards */}
            {topics.length > 0 ? (

                <div className="topic-grid">

                    {topics.map((topic, index) => {

                        const successRate = Math.min(
                            100,
                            Math.max(0, Number(topic.success_rate) || 0)
                        );

                        return (

                            <div className="topic-card" key={topic.topic || index}>

                                {/* Card Header */}
                                <div className="topic-card-header">

                                    <div className="topic-name-wrapper">

                                        <div className="topic-card-icon">
                                            {getTopicIcon(topic.topic)}
                                        </div>

                                        <div>
                                            <h3>
                                                {topic.topic
                                                    ?.replace(/([A-Z])/g, " $1")
                                                    .replace(/^./, char => char.toUpperCase())}
                                            </h3>

                                            <span className="topic-subtitle">
                                                Topic #{index + 1}
                                            </span>
                                        </div>

                                    </div>

                                    <span className={`topic-status ${getStatusClass(topic.status)}`}>
                                        {topic.status || "Recommended"}
                                    </span>

                                </div>

                                {/* Performance Details */}
                                <div className="topic-performance">

                                    <div className="topic-performance-item">
                                        <span>Attempted</span>
                                        <strong>{topic.attempted ?? 0}</strong>
                                    </div>

                                    <div className="topic-performance-item">
                                        <span>Solved</span>
                                        <strong>{topic.solved ?? 0}</strong>
                                    </div>

                                    <div className="topic-performance-item">
                                        <span>Success Rate</span>
                                        <strong className="success-value">
                                            {successRate}%
                                        </strong>
                                    </div>

                                </div>

                                {/* Progress Bar */}
                                <div className="topic-progress-section">

                                    <div className="topic-progress-label">
                                        <span>Success Rate</span>
                                        <strong>{successRate}%</strong>
                                    </div>

                                    <div className="topic-progress-track">
                                        <div
                                            className="topic-progress-fill"
                                            style={{ width: `${successRate}%` }}
                                        ></div>
                                    </div>

                                </div>

                                {/* Recommendation Details */}
                                <div className="topic-details">

                                    <div className="topic-detail-item">
                                        <span className="detail-icon">⚡</span>

                                        <div>
                                            <span>Recommended Difficulty</span>
                                            <strong>
                                                {topic.recommended_difficulty || "Not specified"}
                                            </strong>
                                        </div>
                                    </div>

                                    <div className="topic-detail-item">
                                        <span className="detail-icon">🎯</span>

                                        <div>
                                            <span>Weekly Target</span>
                                            <strong>
                                                {topic.weekly_problems ?? 0} Problems
                                            </strong>
                                        </div>
                                    </div>

                                </div>

                                {/* AI Insight */}
                                <div className="topic-ai-insight">

                                    <div className="insight-heading">
                                        <span>✦</span>
                                        <strong>AI Insight</strong>
                                    </div>

                                    <p>
                                        {topic.reason || "Continue practicing this topic to improve your performance."}
                                    </p>

                                </div>

                            </div>

                        );

                    })}

                </div>

            ) : (

                <div className="topic-empty">
                    <div>📊</div>
                    <h3>No Recommendations Yet</h3>
                    <p>
                        Solve some coding problems to help AI generate
                        personalized topic recommendations.
                    </p>
                </div>

            )}

        </div>
    );
}

export default TopicRecommendations;
