
import { useEffect, useState } from "react";

import WeeklyChart from "../components/WeeklyCharts";
import statsApi from "../api/statsApi";
import { getCurrentUsername } from "../utils/userUtils";
import "./Dashboard.css";

const WEEKLY_GOAL = 20;
const XP_PER_LEVEL = 250;

function Dashboard() {

    const [stats, setStats] = useState(null);

    const [weeklyData, setWeeklyData] = useState([]);

    const [streakData, setStreakData] = useState({
        currentStreak: 0,
        longestStreak: 0
    });

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

    const username = getCurrentUsername();

    const fetchDashboardData = async () => {

        try {

            setLoading(true);
            setError("");

            if (!username) {
                throw new Error("Please login to view your dashboard.");
            }

            // Fetch all dashboard APIs independently
            const results = await Promise.allSettled([

                statsApi.getStats(username),

                statsApi.getWeeklyProgress(username),

                statsApi.getStreak(username)

            ]);

            // Statistics response
            if (results[0].status === "fulfilled") {

                setStats(results[0].value.data || {});

            } else {

                console.error(
                    "Stats API error:",
                    results[0].reason
                );

                throw new Error("Unable to load coding statistics.");

            }

            // Weekly progress response
            if (results[1].status === "fulfilled") {

                const weeklyResponse = results[1].value.data;

                setWeeklyData(
                    Array.isArray(weeklyResponse)
                        ? weeklyResponse
                        : []
                );

            } else {

                console.error(
                    "Weekly Progress API error:",
                    results[1].reason
                );

                setWeeklyData([]);

            }

            // Streak response
            if (results[2].status === "fulfilled") {

                const streakResponse = results[2].value.data;

                console.log(
                    "Streak API Response:",
                    streakResponse
                );

                setStreakData({

                    currentStreak: Number(
                        streakResponse?.currentStreak ?? 0
                    ),

                    longestStreak: Number(
                        streakResponse?.longestStreak ?? 0
                    )

                });

            } else {

                console.error(
                    "Streak API error:",
                    results[2].reason
                );

                setStreakData({
                    currentStreak: 0,
                    longestStreak: 0
                });

            }

        } catch (err) {

            console.error("Dashboard error:", err);

            setError(
                err.response?.data?.message ||
                err.message ||
                "Unable to load dashboard data."
            );

        } finally {

            setLoading(false);

        }

    };

    useEffect(() => {

        fetchDashboardData();

    }, []);

    // Loading state
    if (loading) {

        return (

            <div className="dashboard-loading">

                <div className="dashboard-spinner"></div>

                <h3>Loading your coding journey...</h3>

                <p>Fetching your latest statistics.</p>

            </div>

        );

    }

    // Error state
    if (error) {

        return (

            <div className="dashboard-error">

                <h3>Unable to load dashboard</h3>

                <p>{error}</p>

                <button onClick={fetchDashboardData}>
                    Try Again
                </button>

            </div>

        );

    }

    // Actual database statistics
    const total = Number(stats?.totalProblemsSolved || 0);

    const easy = Number(stats?.easyCount || 0);

    const medium = Number(stats?.mediumCount || 0);

    const hard = Number(stats?.hardCount || 0);

    const xp = Number(stats?.xp || 0);

    // Streak values from backend
    const currentStreak = Number(
        streakData?.currentStreak || 0
    );

    const longestStreak = Number(
        streakData?.longestStreak || 0
    );

    // Difficulty percentages
    const getPercentage = (value) => {

        return total === 0
            ? 0
            : Math.round((value / total) * 100);

    };

    // Weekly progress
    const weeklyTotal = weeklyData.reduce(

        (sum, item) =>
            sum + Number(item.problemSolved || 0),

        0

    );

    const remaining = Math.max(
        WEEKLY_GOAL - weeklyTotal,
        0
    );

    const weeklyPercentage = Math.min(
        (weeklyTotal / WEEKLY_GOAL) * 100,
        100
    );

    // XP level calculation
    const level = Math.floor(xp / XP_PER_LEVEL) + 1;

    const currentLevelXP = xp % XP_PER_LEVEL;

    const xpPercentage = (
        currentLevelXP / XP_PER_LEVEL
    ) * 100;

    // Statistics cards
    const statsCards = [

        {
            title: "Problems Solved",
            value: total,
            subtitle: "Total coding achievements",
            icon: "✓",
            type: "purple"
        },

        {
            title: "Easy",
            value: easy,
            subtitle: `${getPercentage(easy)}% of solved`,
            icon: "E",
            type: "green"
        },

        {
            title: "Medium",
            value: medium,
            subtitle: `${getPercentage(medium)}% of solved`,
            icon: "M",
            type: "orange"
        },

        {
            title: "Hard",
            value: hard,
            subtitle: `${getPercentage(hard)}% of solved`,
            icon: "H",
            type: "red"
        }

    ];

    return (

        <div className="dashboard-page">

            {/* HERO SECTION */}

            <section className="dashboard-hero">

                <div className="hero-content">

                    <div className="hero-badge">

                        <span className="pulse-dot"></span>

                        CODING JOURNEY

                    </div>

                    <h1>
                        Keep pushing,
                        <span> Bhavya! 🚀</span>
                    </h1>

                    <p>
                        You're building momentum. Keep solving,
                        keep learning, and keep growing.
                    </p>

                    {/* Weekly goal */}

                    <div className="hero-progress">

                        <div className="progress-info">

                            <span>Weekly Goal</span>

                            <strong>
                                {weeklyTotal} / {WEEKLY_GOAL} problems
                            </strong>

                        </div>

                        <div className="progress-track">

                            <div
                                className="progress-fill"
                                style={{
                                    width: `${weeklyPercentage}%`
                                }}
                            ></div>

                        </div>

                        <small>

                            {remaining === 0
                                ? "Amazing! Weekly goal completed 🎉"
                                : `${remaining} more problems to complete your goal`
                            }

                        </small>

                    </div>

                </div>

                <div className="hero-graphic">

                    <div className="orbit orbit-one"></div>

                    <div className="orbit orbit-two"></div>

                    <div className="code-symbol">
                        {"</>"}
                    </div>

                    <div className="floating-card card-one">
                        ⚡ {xp.toLocaleString()} XP
                    </div>

                    <div className="floating-card card-two">
                        🏆 Level {level}
                    </div>

                </div>

            </section>

            {/* STATISTICS */}

            <section className="dashboard-section">

                <div className="section-heading">

                    <div>

                        <h2>Your Progress</h2>

                        <p>
                            Your actual coding performance at a glance.
                        </p>

                    </div>

                </div>

                <div className="stats-grid">

                    {statsCards.map((stat) => (

                        <div
                            className={`stat-card ${stat.type}`}
                            key={stat.title}
                        >

                            <div className="stat-card-top">

                                <div className="stat-icon">
                                    {stat.icon}
                                </div>

                                <span className="stat-title">
                                    {stat.title}
                                </span>

                            </div>

                            <div className="stat-value">
                                {stat.value.toLocaleString()}
                            </div>

                            <div className="stat-subtitle">
                                {stat.subtitle}
                            </div>

                        </div>

                    ))}

                </div>

            </section>

            {/* XP AND WEEKLY CONSISTENCY */}

            <section className="analytics-grid">

                {/* XP CARD */}

                <div className="analytics-card xp-card">

                    <div className="analytics-header">

                        <div>

                            <h3>⚡ XP Progress</h3>

                            <p>Level {level} Developer</p>

                        </div>

                        <span className="level-badge">
                            LVL {level}
                        </span>

                    </div>

                    <div className="xp-number">
                        {xp.toLocaleString()} XP
                    </div>

                    <div className="xp-track">

                        <div
                            className="xp-fill"
                            style={{
                                width: `${xpPercentage}%`
                            }}
                        ></div>

                    </div>

                    <div className="xp-footer">

                        <span>
                            {currentLevelXP} XP
                        </span>

                        <span>
                            {XP_PER_LEVEL} XP
                        </span>

                    </div>

                    <p className="xp-next-level">

                        {XP_PER_LEVEL - currentLevelXP} XP
                        remaining for Level {level + 1}

                    </p>

                </div>

                {/* WEEKLY CONSISTENCY CARD */}

                <div className="analytics-card streak-card">

                    <div className="analytics-header">

                        <div>

                            <h3>🔥 Weekly Consistency</h3>

                            <p>Your active coding days</p>

                        </div>

                        <div className="streak-number">

                            {
                                weeklyData.filter(
                                    item =>
                                        Number(item.problemSolved) > 0
                                ).length
                            }

                        </div>

                    </div>

                    {/* WEEKLY DAYS */}

                    <div className="streak-days">

                        {[
                            "Mon", "Tue", "Wed", "Thu",
                            "Fri", "Sat", "Sun"
                        ].map((day, index) => {

                            const record = weeklyData.find(item => {

                                const date = new Date(
                                    item.date + "T00:00:00"
                                );

                                const weekday = date.getDay();

                                const dayIndex = weekday === 0
                                    ? 6
                                    : weekday - 1;

                                return dayIndex === index;

                            });

                            const completed =
                                Number(record?.problemSolved || 0) > 0;

                            return (

                                <div
                                    className={`streak-day ${
                                        completed ? "completed" : ""
                                    }`}
                                    key={day}
                                >

                                    <span>
                                        {day.charAt(0)}
                                    </span>

                                    {completed ? "✓" : "–"}

                                </div>

                            );

                        })}

                    </div>

                    {/* CURRENT AND LONGEST STREAK */}

                    <div className="streak-stats">

                        <div className="streak-stat-item">

                            <span className="streak-stat-icon">
                                🔥
                            </span>

                            <div>

                                <strong>
                                    {currentStreak} Days
                                </strong>

                                <small>
                                    Current Streak
                                </small>

                            </div>

                        </div>

                        <div className="streak-stat-item">

                            <span className="streak-stat-icon">
                                🏆
                            </span>

                            <div>

                                <strong>
                                    {longestStreak} Days
                                </strong>

                                <small>
                                    Longest Streak
                                </small>

                            </div>

                        </div>

                    </div>

<p className="streak-message">
    {weeklyTotal > 0
        ? `You've solved ${weeklyTotal} problems this week. Keep going!`
        : "Start solving problems to build your weekly consistency."
    }
</p>


                </div>

            </section>

            {/* WEEKLY CHART */}

            <section className="dashboard-charts">

                <WeeklyChart weeklyData={weeklyData} />

            </section>

        </div>

    );

}

export default Dashboard;
