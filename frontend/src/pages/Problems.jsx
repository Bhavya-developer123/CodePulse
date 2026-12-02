
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import apiClient from "../api/apiClient";
import getApiErrorMessage from "../utils/apiError";

import "./Problems.css";

function Problems() {
    const navigate = useNavigate();

    const [problems, setProblems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");
    const [actionMessage, setActionMessage] = useState("");
    const [editingProblem, setEditingProblem] = useState(null);
    const [saving, setSaving] = useState(false);
    const [deletingId, setDeletingId] = useState(null);

    const [editForm, setEditForm] = useState({
        title: "",
        difficulty: "Easy",
        topic: "",
        platform: "",
        solvedDate: ""
    });

    useEffect(() => {
        fetchProblems();
    }, []);

    const fetchProblems = async () => {
        try {
            setLoading(true);
            setErrorMessage("");

            const response = await apiClient.get("/api/v1/problems");

            setProblems(response.data);
        } catch (error) {
            console.error("Failed to fetch problems:", error);
            setErrorMessage(getApiErrorMessage(error));
        } finally {
            setLoading(false);
        }
    };

    const getDifficultyClass = (difficulty) => {
        return difficulty?.toLowerCase() || "";
    };

    // Open edit form
    const handleEdit = (problem) => {
        setEditingProblem(problem);

        setEditForm({
            title: problem.title || "",
            difficulty: problem.difficulty || "Easy",
            topic: problem.topic || "",
            platform: problem.platform || "",
            solvedDate: problem.solvedDate || ""
        });

        setActionMessage("");
    };

    // Handle edit form changes
    const handleEditChange = (event) => {
        const { name, value } = event.target;

        setEditForm((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    // Update problem
    const handleUpdate = async (event) => {
        event.preventDefault();

        try {
            setSaving(true);
            setActionMessage("");

            await apiClient.put(
                `/api/v1/problems/${editingProblem.id}`,
                editForm
            );

            setEditingProblem(null);
            setActionMessage("Problem updated successfully!");

            await fetchProblems();
        } catch (error) {
            console.error("Failed to update problem:", error);
            setActionMessage(getApiErrorMessage(error));
        } finally {
            setSaving(false);
        }
    };

    // Delete problem
    const handleDelete = async (problem) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${problem.title}"?`
        );

        if (!confirmed) return;

        try {
            setDeletingId(problem.id);
            setActionMessage("");

            await apiClient.delete(
                `/api/v1/problems/${problem.id}`
            );

            setActionMessage("Problem deleted successfully!");

            if (editingProblem?.id === problem.id) {
                setEditingProblem(null);
            }

            await fetchProblems();
        } catch (error) {
            console.error("Failed to delete problem:", error);
            setActionMessage(getApiErrorMessage(error));
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <div className="problems-page">

            <div className="problems-page-header">
                <div>
                    <span className="page-label">CODEPULSE</span>
                    <h1>Problems</h1>
                    <p>
                        Track your coding journey and keep improving every day.
                    </p>
                </div>

                <button
                    className="add-problem-button"
                    onClick={() => navigate("/add-problem")}
                >
                    <span className="add-icon">+</span>
                    Add Problem
                </button>
            </div>

            {/* Statistics */}
            <div className="problems-stats">

                <div className="problem-stat-card">
                    <div className="problem-stat-icon total-icon">#</div>
                    <div>
                        <span>Total Solved</span>
                        <strong>{problems.length}</strong>
                    </div>
                </div>

                <div className="problem-stat-card">
                    <div className="problem-stat-icon easy-icon">E</div>
                    <div>
                        <span>Easy</span>
                        <strong>
                            {problems.filter(
                                (p) => p.difficulty?.toLowerCase() === "easy"
                            ).length}
                        </strong>
                    </div>
                </div>

                <div className="problem-stat-card">
                    <div className="problem-stat-icon medium-icon">M</div>
                    <div>
                        <span>Medium</span>
                        <strong>
                            {problems.filter(
                                (p) => p.difficulty?.toLowerCase() === "medium"
                            ).length}
                        </strong>
                    </div>
                </div>

                <div className="problem-stat-card">
                    <div className="problem-stat-icon hard-icon">H</div>
                    <div>
                        <span>Hard</span>
                        <strong>
                            {problems.filter(
                                (p) => p.difficulty?.toLowerCase() === "hard"
                            ).length}
                        </strong>
                    </div>
                </div>

            </div>

            <div className="problems-card">

                <div className="problems-card-header">
                    <div>
                        <h2>Solved Problems</h2>
                        <p>Your recently recorded coding problems</p>
                    </div>

                    <button
                        className="refresh-button"
                        onClick={fetchProblems}
                        disabled={loading}
                    >
                        ↻ Refresh
                    </button>
                </div>

                {actionMessage && (
                    <div className="problems-action-message">
                        {actionMessage}
                    </div>
                )}

                {errorMessage && (
                    <div className="problems-error">
                        <strong>Unable to load problems</strong>
                        <span>{errorMessage}</span>
                        <button onClick={fetchProblems}>Try Again</button>
                    </div>
                )}

                {loading && (
                    <div className="problems-loading">
                        <div className="loading-spinner"></div>
                        <p>Loading your problems...</p>
                    </div>
                )}

                {!loading && !errorMessage && problems.length === 0 && (
                    <div className="empty-problems">
                        <div className="empty-icon">+</div>
                        <h3>No problems yet</h3>
                        <p>
                            Start tracking your coding progress by adding
                            your first solved problem.
                        </p>
                        <button
                            className="empty-add-button"
                            onClick={() => navigate("/add-problem")}
                        >
                            Add Your First Problem
                        </button>
                    </div>
                )}

                {!loading && !errorMessage && problems.length > 0 && (
                    <div className="problems-table-wrapper">
                        <table className="problems-table">

                            <thead>
                                <tr>
                                    <th>Problem</th>
                                    <th>Difficulty</th>
                                    <th>Topic</th>
                                    <th>Platform</th>
                                    <th>Solved Date</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {problems.map((problem) => (
                                    <tr key={problem.id}>

                                        <td>
                                            <div className="problem-title-cell">
                                                <div className="problem-number">
                                                    #{problem.id}
                                                </div>
                                                <div>
                                                    <strong>{problem.title}</strong>
                                                    <span>{problem.username}</span>
                                                </div>
                                            </div>
                                        </td>

                                        <td>
                                            <span className={`difficulty-badge ${getDifficultyClass(problem.difficulty)}`}>
                                                {problem.difficulty}
                                            </span>
                                        </td>

                                        <td>
                                            <span className="topic-badge">
                                                {problem.topic || "—"}
                                            </span>
                                        </td>

                                        <td>
                                            <span className="platform-badge">
                                                {problem.platform || "—"}
                                            </span>
                                        </td>

                                        <td>
                                            <span className="solved-date">
                                                {problem.solvedDate || "—"}
                                            </span>
                                        </td>

                                        <td>
                                            <div className="problem-actions">
                                                <button
                                                    className="edit-problem-button"
                                                    onClick={() => handleEdit(problem)}
                                                    disabled={deletingId === problem.id}
                                                >
                                                    Edit
                                                </button>

                                                <button
                                                    className="delete-problem-button"
                                                    onClick={() => handleDelete(problem)}
                                                    disabled={deletingId === problem.id}
                                                >
                                                    {deletingId === problem.id
                                                        ? "Deleting..."
                                                        : "Delete"}
                                                </button>
                                            </div>
                                        </td>

                                    </tr>
                                ))}
                            </tbody>

                        </table>
                    </div>
                )}

            </div>

            {/* Edit Problem Modal */}
            {editingProblem && (
                <div className="edit-problem-overlay">
                    <div className="edit-problem-modal">

                        <div className="edit-modal-header">
                            <div>
                                <span className="page-label">CODEPULSE</span>
                                <h2>Edit Problem</h2>
                                <p>Update your recorded problem details.</p>
                            </div>

                            <button
                                className="edit-modal-close"
                                onClick={() => setEditingProblem(null)}
                                type="button"
                            >
                                ×
                            </button>
                        </div>

                        <form onSubmit={handleUpdate}>

                            <label>Problem Title</label>
                            <input
                                name="title"
                                value={editForm.title}
                                onChange={handleEditChange}
                                required
                            />

                            <label>Difficulty</label>
                            <select
                                name="difficulty"
                                value={editForm.difficulty}
                                onChange={handleEditChange}
                                required
                            >
                                <option value="Easy">Easy</option>
                                <option value="Medium">Medium</option>
                                <option value="Hard">Hard</option>
                            </select>

                            <label>Topic</label>
                            <input
                                name="topic"
                                value={editForm.topic}
                                onChange={handleEditChange}
                            />

                            <label>Platform</label>
                            <input
                                name="platform"
                                value={editForm.platform}
                                onChange={handleEditChange}
                            />

                            <label>Solved Date</label>
                            <input
                                type="date"
                                name="solvedDate"
                                value={editForm.solvedDate}
                                onChange={handleEditChange}
                                required
                            />

                            <div className="edit-modal-actions">
                                <button
                                    type="button"
                                    className="cancel-edit-button"
                                    onClick={() => setEditingProblem(null)}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="save-edit-button"
                                    disabled={saving}
                                >
                                    {saving ? "Saving..." : "Save Changes"}
                                </button>
                            </div>

                        </form>
                    </div>
                </div>
            )}

        </div>
    );
}

export default Problems;
