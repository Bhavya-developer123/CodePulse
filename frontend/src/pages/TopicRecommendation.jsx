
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

                const response =
                    await aiApi.getTopicRecommendations();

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

    if (loading) {
        return (
            <div className="topic-loading">
                <h2>Analyzing Your Coding Performance...</h2>
                <p>Our AI is studying your solved problems.</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="topic-error">
                <h2>Unable to Load Recommendations</h2>
                <p>{error}</p>

                <button onClick={() => window.location.reload()}>
                    Try Again
                </button>
            </div>
        );
    }

    return (
        <div className="topic-recommendations">

            <h1>AI Topic Recommendations</h1>

            <p>
                Personalized recommendations based on your coding history.
            </p>

            {recommendations && (
                <pre>
                    {JSON.stringify(recommendations, null, 2)}
                </pre>
            )}

        </div>
    );
}

export default TopicRecommendations;
