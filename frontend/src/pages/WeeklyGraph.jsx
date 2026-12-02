import { useEffect, useState } from "react";
import statsApi from "../api/statsApi";
import { getCurrentUsername } from "../utils/userUtils";

function WeeklyGraph() {
    const [weeklyData, setWeeklyData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const username = getCurrentUsername();

    const fetchWeeklyData = async () => {
        try {
            setLoading(true);
            setError("");

            if (!username) {
                throw new Error("Please login to view weekly progress.");
            }

            const response = await statsApi.getWeeklyProgress(username);

            const records = Array.isArray(response.data)
                ? response.data
                : [];

            // Generate Monday through Sunday for the current week.
            const today = new Date();
            const monday = new Date(
                today.getFullYear(),
                today.getMonth(),
                today.getDate()
            );

            const dayOfWeek = monday.getDay();
            monday.setDate(
                monday.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1)
            );

            const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

            const formattedData = days.map((day, index) => {
                const date = new Date(monday);
                date.setDate(monday.getDate() + index);

                const dateKey = [
                    date.getFullYear(),
                    String(date.getMonth() + 1).padStart(2, "0"),
                    String(date.getDate()).padStart(2, "0")
                ].join("-");

                const record = records.find(
                    item => item.date === dateKey
                );

                return {
                    day,
                    date: dateKey,
                    solved: Number(record?.problemSolved || 0)
                };
            });

            setWeeklyData(formattedData);
        } catch (err) {
            console.error("Weekly progress error:", err);

            setError(
                err.response?.data?.message ||
                err.message ||
                "Unable to load weekly progress."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchWeeklyData();
    }, []);

    if (loading) {
        return (
            <div className="weekly-page">
                <section className="weekly-header">
                    <div>
                        <span className="weekly-badge">
                            WEEKLY PROGRESS
                        </span>
                        <h1>Weekly Progress</h1>
                        <p>Loading your coding activity...</p>
                    </div>
                </section>
            </div>
        );
    }

    if (error) {
        return (
            <div className="weekly-page">
                <section className="weekly-header">
                    <div>
                        <span className="weekly-badge">
                            WEEKLY PROGRESS
                        </span>
                        <h1>Weekly Progress</h1>
                        <p>{error}</p>
                        <button onClick={fetchWeeklyData}>
                            Try Again
                        </button>
                    </div>
                </section>
            </div>
        );
    }

    const totalSolved = weeklyData.reduce(
        (total, item) => total + item.solved,
        0
    );

    const highestDay = weeklyData.reduce(
        (highest, item) =>
            item.solved > highest.solved ? item : highest,
        weeklyData[0]
    );

    return (
        <div className="weekly-page">
            <section className="weekly-header">
                <div>
                    <span className="weekly-badge">
                        WEEKLY PROGRESS
                    </span>

                    <h1>Weekly Progress</h1>

                    <p>
                        Track your coding activity throughout the week.
                    </p>
                </div>

                <div className="weekly-icon">
                    📈
                </div>
            </section>

            <section className="weekly-summary">
                <div className="weekly-summary-card">
                    <span>Problems This Week</span>
                    <strong>{totalSolved}</strong>
                </div>

                <div className="weekly-summary-card">
                    <span>Most Productive Day</span>
                    <strong>
                        {totalSolved === 0 ? "—" : highestDay.day}
                    </strong>
                </div>

                <div className="weekly-summary-card">
                    <span>Best Day Problems</span>
                    <strong>
                        {totalSolved === 0 ? 0 : highestDay.solved}
                    </strong>
                </div>
            </section>

            <section className="weekly-chart-card">
                <div className="weekly-chart-header">
                    <div>
                        <h2>Problems Solved</h2>
                        <p>
                            Your coding activity for the current week.
                        </p>
                    </div>
                </div>

                <div className="weekly-chart">
                    {weeklyData.map(item => (
                        <div
                            className="chart-column"
                            key={item.date}
                        >
                            <div className="chart-value">
                                {item.solved}
                            </div>

                            <div
                                className="chart-bar"
                                style={{
                                    height: `${Math.max(item.solved * 35, 4)}px`
                                }}
                            />

                            <span className="chart-day">
                                {item.day}
                            </span>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
}

export default WeeklyGraph;
