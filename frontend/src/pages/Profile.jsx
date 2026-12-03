
import { useEffect, useState } from "react";

import profileApi from "../api/profileApi";
import statsApi from "../api/statsApi";

function Profile() {

    const [user, setUser] = useState(null);
    const [stats, setStats] = useState(null);

    const [streakData, setStreakData] = useState({
        currentStreak: 0,
        longestStreak: 0
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [editing, setEditing] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [formData, setFormData] = useState({
        name: "",
        college: ""
    });

    // Load profile when component mounts
    useEffect(() => {
        loadProfile();
    }, []);

    const loadProfile = async () => {

        try {

            setLoading(true);
            setError("");

            // Fetch logged-in user's profile
            const profileResponse =
                await profileApi.getMyProfile();

            const profileData = profileResponse.data;

            setUser(profileData);

            setFormData({
                name: profileData.name || "",
                college: profileData.college || ""
            });

            // Fetch coding statistics
            try {

                const statsResponse =
                    await statsApi.getStats(profileData.email);

                console.log(
                    "Profile Stats Response:",
                    statsResponse.data
                );

                setStats(statsResponse.data);

            } catch (statsError) {

                console.error(
                    "Unable to load statistics:",
                    statsError
                );

                setStats(null);
            }

            // Fetch streak information independently
            try {

                const streakResponse =
                    await statsApi.getStreak(profileData.email);

                console.log(
                    "Profile Streak Response:",
                    streakResponse.data
                );

                setStreakData({

                    currentStreak: Number(
                        streakResponse.data?.currentStreak ?? 0
                    ),

                    longestStreak: Number(
                        streakResponse.data?.longestStreak ?? 0
                    )

                });

            } catch (streakError) {

                console.error(
                    "Unable to load streak information:",
                    streakError
                );

                setStreakData({
                    currentStreak: 0,
                    longestStreak: 0
                });
            }

        } catch (err) {

            console.error(
                "Unable to load profile:",
                err
            );

            setError(
                err.response?.data?.message ||
                "Unable to load your profile. Please try again."
            );

        } finally {

            setLoading(false);

        }

    };

    // Handle input changes
    const handleInputChange = (e) => {

        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));

    };

    // Edit profile
    const handleEdit = () => {

        setFormData({
            name: user.name || "",
            college: user.college || ""
        });

        setEditing(true);
        setError("");
        setSuccess("");

    };

    // Cancel editing
    const handleCancel = () => {

        setFormData({
            name: user.name || "",
            college: user.college || ""
        });

        setEditing(false);
        setError("");

    };

    // Save profile
    const handleSave = async () => {

        if (!formData.name.trim()) {

            setError("Name cannot be empty.");
            return;

        }

        try {

            setSaving(true);
            setError("");
            setSuccess("");

            const response =
                await profileApi.updateMyProfile({

                    name: formData.name.trim(),
                    college: formData.college.trim()

                });

            setUser(response.data);

            setFormData({
                name: response.data.name || "",
                college: response.data.college || ""
            });

            setEditing(false);

            setSuccess("Profile updated successfully!");

        } catch (err) {

            console.error(
                "Unable to update profile:",
                err
            );

            setError(
                err.response?.data?.message ||
                "Unable to update your profile."
            );

        } finally {

            setSaving(false);

        }

    };

    // Loading state
    if (loading) {

        return (

            <div className="profile-page">

                <p>Loading your profile...</p>

            </div>

        );

    }

    // Error state
    if (!user) {

        return (

            <div className="profile-page">

                <p>
                    {error || "Profile not found."}
                </p>

                <button onClick={loadProfile}>
                    Retry
                </button>

            </div>

        );

    }

    // Statistics
    const totalSolved = Number(
        stats?.totalProblemsSolved || 0
    );

    const easy = Number(
        stats?.easyCount || 0
    );

    const medium = Number(
        stats?.mediumCount || 0
    );

    const hard = Number(
        stats?.hardCount || 0
    );

    const totalXP = Number(
        stats?.xp || 0
    );

    // Difficulty percentages
    const easyPercentage = totalSolved
        ? (easy / totalSolved) * 100
        : 0;

    const mediumPercentage = totalSolved
        ? (medium / totalSolved) * 100
        : 0;

    const hardPercentage = totalSolved
        ? (hard / totalSolved) * 100
        : 0;

    return (

        <div className="profile-page">

            {/* PROFILE HEADER */}

            <section className="profile-header">

                <div className="profile-main">

                    <div className="profile-avatar">
                        {user.name?.charAt(0).toUpperCase()}
                    </div>

                    <div>

                        <span className="profile-badge">
                            CODEPULSE MEMBER
                        </span>

                        <h1>{user.name}</h1>

                        <p>{user.role}</p>

                    </div>

                </div>

                {!editing && (

                    <button
                        className="edit-profile-button"
                        onClick={handleEdit}
                    >
                        ✏️ Edit Profile
                    </button>

                )}

            </section>

            {/* ERROR MESSAGE */}

            {error && (

                <p style={{
                    color: "red",
                    margin: "12px 0"
                }}>
                    {error}
                </p>

            )}

            {/* SUCCESS MESSAGE */}

            {success && (

                <p style={{
                    color: "green",
                    margin: "12px 0"
                }}>
                    {success}
                </p>

            )}

            {/* PERSONAL INFORMATION */}

            <section className="profile-info-card">

                <div className="profile-section-title">

                    <div>

                        <h2>Personal Information</h2>

                        <p>
                            Your CodePulse account information.
                        </p>

                    </div>

                </div>

                {editing ? (

                    <div className="profile-info-grid">

                        <div className="profile-info-item">

                            <span>Full Name</span>

                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleInputChange}
                                maxLength={100}
                            />

                        </div>

                        <div className="profile-info-item">

                            <span>Email</span>

                            <strong>{user.email}</strong>

                        </div>

                        <div className="profile-info-item">

                            <span>College</span>

                            <input
                                type="text"
                                name="college"
                                value={formData.college}
                                onChange={handleInputChange}
                                maxLength={150}
                            />

                        </div>

                        <div className="profile-info-item">

                            <span>Role</span>

                            <strong>{user.role}</strong>

                        </div>

                        <div style={{
                            gridColumn: "1 / -1",
                            display: "flex",
                            gap: "12px",
                            marginTop: "12px"
                        }}>

                            <button
                                className="edit-profile-button"
                                onClick={handleSave}
                                disabled={saving}
                            >
                                {saving
                                    ? "Saving..."
                                    : "Save Changes"}
                            </button>

                            <button
                                className="edit-profile-button"
                                onClick={handleCancel}
                                disabled={saving}
                            >
                                Cancel
                            </button>

                        </div>

                    </div>

                ) : (

                    <div className="profile-info-grid">

                        <div className="profile-info-item">
                            <span>Full Name</span>
                            <strong>{user.name}</strong>
                        </div>

                        <div className="profile-info-item">
                            <span>Email</span>
                            <strong>{user.email}</strong>
                        </div>

                        <div className="profile-info-item">
                            <span>College</span>
                            <strong>{user.college || "Not added"}</strong>
                        </div>

                        <div className="profile-info-item">
                            <span>Role</span>
                            <strong>{user.role}</strong>
                        </div>

                    </div>

                )}

            </section>

            {/* STATISTICS */}

            <section className="profile-stats">

                {/* TOTAL XP */}

                <div className="profile-stat-card">

                    <span className="stat-icon">⚡</span>

                    <div>
                        <span>Total XP</span>
                        <strong>{totalXP}</strong>
                    </div>

                </div>

                {/* PROBLEMS SOLVED */}

                <div className="profile-stat-card">

                    <span className="stat-icon">💻</span>

                    <div>
                        <span>Problems Solved</span>
                        <strong>{totalSolved}</strong>
                    </div>

                </div>

                {/* CURRENT STREAK */}

                <div className="profile-stat-card">

                    <span className="stat-icon">🔥</span>

                    <div>
                        <span>Current Streak</span>

                        <strong>
                            {streakData.currentStreak} Days
                        </strong>
                    </div>

                </div>

                {/* LONGEST STREAK */}

                <div className="profile-stat-card">

                    <span className="stat-icon">🏆</span>

                    <div>
                        <span>Longest Streak</span>

                        <strong>
                            {streakData.longestStreak} Days
                        </strong>
                    </div>

                </div>

            </section>

            {/* PROBLEM DISTRIBUTION */}

            <section className="profile-progress-card">

                <div className="profile-section-title">

                    <div>

                        <h2>Problem Distribution</h2>

                        <p>
                            Your solved problems by difficulty.
                        </p>

                    </div>

                </div>

                <div className="difficulty-progress">

                    {/* EASY */}

                    <div className="difficulty-row">

                        <div className="difficulty-label">
                            <span>Easy</span>
                            <strong>{easy}</strong>
                        </div>

                        <div className="progress-track">

                            <div
                                className="progress-fill easy-progress"
                                style={{
                                    width: `${easyPercentage}%`
                                }}
                            ></div>

                        </div>

                    </div>

                    {/* MEDIUM */}

                    <div className="difficulty-row">

                        <div className="difficulty-label">
                            <span>Medium</span>
                            <strong>{medium}</strong>
                        </div>

                        <div className="progress-track">

                            <div
                                className="progress-fill medium-progress"
                                style={{
                                    width: `${mediumPercentage}%`
                                }}
                            ></div>

                        </div>

                    </div>

                    {/* HARD */}

                    <div className="difficulty-row">

                        <div className="difficulty-label">
                            <span>Hard</span>
                            <strong>{hard}</strong>
                        </div>

                        <div className="progress-track">

                            <div
                                className="progress-fill hard-progress"
                                style={{
                                    width: `${hardPercentage}%`
                                }}
                            ></div>

                        </div>

                    </div>

                </div>

            </section>

        </div>

    );

}

export default Profile;
