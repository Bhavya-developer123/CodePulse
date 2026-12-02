
import { useEffect, useState } from "react";
import leaderboardApi from "../api/leaderboardApi";


function Leaderboard() {

    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchLeaderboard = async () => {
        try {
            setLoading(true);
            setError("");

            const response =
                await leaderboardApi.getLeaderboard();

            setData(response.data);

        } catch (err) {
            console.error("Leaderboard error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load leaderboard."
            );

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLeaderboard();
    }, []);

    if (loading) {
        return (
            <div className="leaderboard-page">
                <h2>Loading leaderboard...</h2>
            </div>
        );
    }

    if (error) {
        return (
            <div className="leaderboard-page">
                <h2>Unable to load leaderboard</h2>
                <p>{error}</p>
                <button onClick={fetchLeaderboard}>
                    Try Again
                </button>
            </div>
        );
    }

    const leaderboard = data?.leaderboard || [];

    const topThree = leaderboard.slice(0, 3);

    return (
        <div className="leaderboard-page">

            {/* Header */}

            <section className="leaderboard-header">

                <div>
                    <span className="leaderboard-badge">
                        CODEPULSE RANKINGS
                    </span>

                    <h1>Leaderboard</h1>

                    <p>
                        See how you compare with other CodePulse users.
                    </p>
                </div>

                <div className="leaderboard-trophy">
                    🏆
                </div>

            </section>

            {/* Top Three */}

            <section className="top-three">

                {topThree.map((user) => (

                    <div
                        className={`top-user rank-${user.rank}`}
                        key={user.rank}
                    >

                        <div className="top-rank">
                            {user.rank === 1 && "🥇"}
                            {user.rank === 2 && "🥈"}
                            {user.rank === 3 && "🥉"}
                        </div>

                        <div className="top-avatar">
                            {user.username.charAt(0).toUpperCase()}
                        </div>

                        <h2>{user.username}</h2>

                        <span className="top-position">
                            Rank #{user.rank}
                        </span>

                        <p>
                            {user.solved} Problems Solved
                        </p>

                        <div className="top-xp">
                            <span>⚡</span>
                            {user.xp} XP
                        </div>

                    </div>

                ))}

            </section>

            {/* Leaderboard Table */}

            <section className="leaderboard-card">

                <div className="leaderboard-summary">

                    <div className="summary-item">
                        <span>Total Users</span>
                        <strong>{data?.totalUsers || 0}</strong>
                    </div>

                    <div className="summary-item">
                        <span>Your Rank</span>
                        <strong>
                            {data?.yourRank
                                ? `#${data.yourRank}`
                                : "—"}
                        </strong>
                    </div>

                    <div className="summary-item">
                        <span>Your XP</span>
                        <strong>{data?.yourXp || 0}</strong>
                    </div>

                    <div className="summary-item">
                        <span>Problems Solved</span>
                        <strong>{data?.yourSolved || 0}</strong>
                    </div>

                </div>

                <div className="leaderboard-table-header">

                    <div>
                        <h2>Global Rankings</h2>

                        <p>
                            Track XP and problems solved by users.
                        </p>
                    </div>

                </div>

                <div className="leaderboard-table-wrapper">

                    <table className="leaderboard-table">

                        <thead>
                            <tr>
                                <th>Rank</th>
                                <th>User</th>
                                <th>XP</th>
                                <th>Problems Solved</th>
                            </tr>
                        </thead>

                        <tbody>

                            {leaderboard.map((user) => (

                                <tr
                                    key={user.rank}
                                    className={
                                        user.currentUser
                                            ? "current-user-row"
                                            : ""
                                    }
                                >

                                    <td>
                                        <span
                                            className={
                                                user.rank <= 3
                                                    ? `rank-badge rank-${user.rank}`
                                                    : "rank-badge"
                                            }
                                        >
                                            #{user.rank}
                                        </span>
                                    </td>

                                    <td>
                                        <div className="leaderboard-user">

                                            <div className="user-avatar">
                                                {user.username.charAt(0).toUpperCase()}
                                            </div>

                                            <span>
                                                {user.username}

                                                {user.currentUser && (
                                                    <span className="you-badge">
                                                        You
                                                    </span>
                                                )}
                                            </span>

                                        </div>
                                    </td>

                                    <td>
                                        <span className="xp-value">
                                            ⚡ {user.xp}
                                        </span>
                                    </td>

                                    <td>
                                        <span className="solved-value">
                                            {user.solved}
                                        </span>
                                    </td>

                                </tr>

                            ))}

                            {leaderboard.length === 0 && (
                                <tr>
                                    <td colSpan="4">
                                        No users found.
                                    </td>
                                </tr>
                            )}

                        </tbody>

                    </table>

                </div>

            </section>

        </div>
    );
}

export default Leaderboard;
