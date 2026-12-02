import { useEffect, useState } from "react";

import profileApi from "../api/profileApi";
import statsApi from "../api/statsApi";

function Profile() {

    const [user, setUser] = useState(null);
    const [stats, setStats] = useState(null);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [editing, setEditing] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [formData, setFormData] = useState({
        name: "",
        college: ""
    });

    useEffect(() => {
        loadProfile();
    }, []);

    const loadProfile = async () => {

        try {
            setLoading(true);
            setError("");

            const profileResponse = await profileApi.getMyProfile();

            const profileData = profileResponse.data;

            setUser(profileData);

            setFormData({
                name: profileData.name || "",
                college: profileData.college || ""
            });

            // Load the logged-in user's coding statistics.
            try {
                const statsResponse = await statsApi.getStats(
                    profileData.email
                );

                setStats(statsResponse.data);

            } catch (statsError) {
                console.error("Unable to load statistics:", statsError);
                setStats(null);
            }

        } catch (err) {

            console.error("Unable to load profile:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load your profile. Please try again."
            );

        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {

        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const handleEdit = () => {

        setFormData({
            name: user.name || "",
            college: user.college || ""
        });

        setEditing(true);
        setError("");
        setSuccess("");
    };

    const handleCancel = () => {

        setFormData({
            name: user.name || "",
            college: user.college || ""
        });

        setEditing(false);
        setError("");
    };

    const handleSave = async () => {

        if (!formData.name.trim()) {
            setError("Name cannot be empty.");
            return;
        }

        try {

            setSaving(true);
            setError("");
            setSuccess("");

            const response = await profileApi.updateMyProfile({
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

            console.error("Unable to update profile:", err);

            setError(
                err.response?.data?.message ||
                "Unable to update your profile."
            );

        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="profile-page">
                <p>Loading your profile...</p>
            </div>
        );
    }

    if (!user) {
        return (
            <div className="profile-page">
                <p>{error || "Profile not found."}</p>
                <button onClick={loadProfile}>
                    Retry
                </button>
            </div>
        );
    }

    const totalSolved = stats?.totalProblemsSolved || 0;
    const easy = stats?.easyCount || 0;
    const medium = stats?.mediumCount || 0;
    const hard = stats?.hardCount || 0;
    const totalXP = stats?.xp || 0;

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

            {/* Profile Header */}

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

            {error && (
                <p style={{ color: "red", margin: "12px 0" }}>
                    {error}
                </p>
            )}

            {success && (
                <p style={{ color: "green", margin: "12px 0" }}>
                    {success}
                </p>
            )}

            {/* Personal Information */}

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
                                {saving ? "Saving..." : "Save Changes"}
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

            {/* Statistics */}

            <section className="profile-stats">

                <div className="profile-stat-card">

                    <span className="stat-icon">⚡</span>

                    <div>
                        <span>Total XP</span>
                        <strong>{totalXP}</strong>
                    </div>

                </div>

                <div className="profile-stat-card">

                    <span className="stat-icon">💻</span>

                    <div>
                        <span>Problems Solved</span>
                        <strong>{totalSolved}</strong>
                    </div>

                </div>

                <div className="profile-stat-card">

                    <span className="stat-icon">🔥</span>

                    <div>
                        <span>Current Streak</span>
                        <strong>—</strong>
                    </div>

                </div>

                <div className="profile-stat-card">

                    <span className="stat-icon">🏆</span>

                    <div>
                        <span>Longest Streak</span>
                        <strong>—</strong>
                    </div>

                </div>

            </section>

            {/* Problem Distribution */}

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